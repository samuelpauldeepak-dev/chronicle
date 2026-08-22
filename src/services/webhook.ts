import { prisma } from "@/lib/prisma"
import crypto from "crypto"

// Webhook delivery constants
const MAX_ATTEMPTS = 5
const BASE_RETRY_MS = 5000 // 5 seconds
const WEBHOOK_TIMEOUT_MS = 10000 // 10 seconds

export function generateWebhookSecret(): string {
  return crypto.randomBytes(32).toString('hex')
}

export function signWebhookPayload(secret: string, timestamp: string, payload: string): string {
  const data = `${timestamp}.${payload}`
  return crypto.createHmac('sha256', secret).update(data).digest('hex')
}

// Basic SSRF protection (Block private IPs)
export function validateWebhookUrl(urlStr: string): { valid: boolean; error?: string } {
  try {
    const url = new URL(urlStr)
    if (url.protocol !== 'https:' && url.protocol !== 'http:') {
      return { valid: false, error: 'Only HTTP and HTTPS protocols are allowed' }
    }
    
    const hostname = url.hostname
    
    // Naive string checks for private ranges/localhost
    if (
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === '::1' ||
      hostname.startsWith('10.') ||
      hostname.startsWith('192.168.') ||
      hostname.match(/^172\.(1[6-9]|2[0-9]|3[0-1])\./) ||
      hostname === '169.254.169.254' ||
      hostname.endsWith('.internal') ||
      hostname.endsWith('.local')
    ) {
      // In a real production system we'd resolve DNS to catch DNS rebinding to private IPs,
      // but for this MVP, static checks provide basic SSRF protection.
      return { valid: false, error: 'Local or private URLs are not permitted' }
    }
    
    return { valid: true }
  } catch {
    return { valid: false, error: 'Invalid URL' }
  }
}

export async function processOutboxEvents() {
  // Grab pending events
  const pendingEvents = await prisma.outboxEvent.findMany({
    where: { status: "PENDING" },
    orderBy: { createdAt: 'asc' },
    take: 50 // process in batches
  })

  if (pendingEvents.length === 0) return 0

  for (const event of pendingEvents) {
    await prisma.$transaction(async (tx) => {
      // Mark event as processing
      await tx.outboxEvent.update({
        where: { id: event.id },
        data: { status: "PROCESSING" }
      })

      // Find subscribers for this event
      const endpoints = await tx.webhookEndpoint.findMany({
        where: {
          active: true,
          events: { contains: event.eventType } // Naive check, assuming exact match from comma separated list
        }
      })

      // Filter accurate matches
      const activeEndpoints = endpoints.filter(ep => 
        ep.events.split(',').map(e => e.trim()).includes(event.eventType)
      )

      // Create WebhookDelivery records
      for (const endpoint of activeEndpoints) {
        await tx.webhookDelivery.create({
          data: {
            endpointId: endpoint.id,
            eventId: event.id,
            status: "PENDING",
            nextAttemptAt: new Date()
          }
        })
      }

      // Mark event as processed
      await tx.outboxEvent.update({
        where: { id: event.id },
        data: { status: "PROCESSED", processedAt: new Date() }
      })
    })
  }
  
  return pendingEvents.length
}

export async function deliverWebhooks() {
  const deliveries = await prisma.webhookDelivery.findMany({
    where: {
      OR: [
        { status: "PENDING", nextAttemptAt: { lte: new Date() } },
        { status: "RETRYING", nextAttemptAt: { lte: new Date() } }
      ]
    },
    include: {
      endpoint: true,
    },
    take: 20
  })

  if (deliveries.length === 0) return 0

  // Fetch the related events
  const eventIds = [...new Set(deliveries.map(d => d.eventId))]
  const events = await prisma.outboxEvent.findMany({
    where: { id: { in: eventIds } }
  })
  const eventMap = new Map(events.map(e => [e.id, e]))

  for (const delivery of deliveries) {
    const event = eventMap.get(delivery.eventId)
    if (!event) {
      await prisma.webhookDelivery.update({
        where: { id: delivery.id },
        data: { status: "FAILED", lastError: "Event not found" }
      })
      continue
    }

    const attemptCount = delivery.attemptCount + 1
    const timestamp = Math.floor(Date.now() / 1000).toString()
    
    // Construct Payload envelope
    const payloadObject = {
      id: event.id,
      type: event.eventType,
      apiVersion: event.version,
      createdAt: event.createdAt.toISOString(),
      data: JSON.parse(event.payload)
    }
    const payloadStr = JSON.stringify(payloadObject)
    
    // Sign payload
    const signature = signWebhookPayload(delivery.endpoint.secret, timestamp, payloadStr)

    const headers = {
      'Content-Type': 'application/json',
      'Chronicle-Event-ID': event.id,
      'Chronicle-Event': event.eventType,
      'Chronicle-Delivery-ID': delivery.id,
      'Chronicle-Timestamp': timestamp,
      'Chronicle-Signature': `v1=${signature}`,
      'User-Agent': 'Chronicle-Webhook-Delivery/1.0'
    }

    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), WEBHOOK_TIMEOUT_MS)

      const response = await fetch(delivery.endpoint.url, {
        method: 'POST',
        headers,
        body: payloadStr,
        signal: controller.signal
      })

      clearTimeout(timeoutId)

      let responseBody = ''
      try { responseBody = await response.text() } catch (e) { /* ignore */ }

      const isSuccess = response.status >= 200 && response.status < 300

      if (isSuccess) {
        await prisma.webhookDelivery.update({
          where: { id: delivery.id },
          data: {
            status: "SUCCESS",
            attemptCount,
            responseStatus: response.status,
            responseBody: responseBody.substring(0, 1000), // bounded preview
            lastError: null,
            nextAttemptAt: null
          }
        })
      } else {
        // Retry logic
        const willRetry = attemptCount < MAX_ATTEMPTS
        const nextAttemptAt = willRetry ? new Date(Date.now() + BASE_RETRY_MS * Math.pow(2, attemptCount)) : null

        await prisma.webhookDelivery.update({
          where: { id: delivery.id },
          data: {
            status: willRetry ? "RETRYING" : "EXHAUSTED",
            attemptCount,
            responseStatus: response.status,
            responseBody: responseBody.substring(0, 1000),
            lastError: `HTTP Error: ${response.status}`,
            nextAttemptAt
          }
        })
      }

    } catch (error: any) {
      const isAbort = error.name === 'AbortError'
      const errorMsg = isAbort ? 'Request Timeout' : (error.message || 'Unknown Network Error')

      const willRetry = attemptCount < MAX_ATTEMPTS
      const nextAttemptAt = willRetry ? new Date(Date.now() + BASE_RETRY_MS * Math.pow(2, attemptCount)) : null

      await prisma.webhookDelivery.update({
        where: { id: delivery.id },
        data: {
          status: willRetry ? "RETRYING" : "EXHAUSTED",
          attemptCount,
          lastError: errorMsg,
          nextAttemptAt
        }
      })
    }
  }

  return deliveries.length
}
