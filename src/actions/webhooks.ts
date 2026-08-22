"use server"

import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import { generateWebhookSecret, validateWebhookUrl } from "@/services/webhook"

const webhookSchema = z.object({
  name: z.string().min(1, "Name is required"),
  url: z.string().url("Must be a valid URL"),
  events: z.string().min(1, "At least one event must be selected"),
})

export async function createWebhookEndpointAction(values: z.infer<typeof webhookSchema>) {
  const session = await auth()
  if (!session?.user?.id) return { error: "Unauthorized" }

  const validatedFields = webhookSchema.safeParse(values)
  if (!validatedFields.success) return { error: "Invalid fields" }

  const data = validatedFields.data

  const urlValidation = validateWebhookUrl(data.url)
  if (!urlValidation.valid) {
    return { error: urlValidation.error }
  }

  try {
    const secret = generateWebhookSecret()
    
    await prisma.webhookEndpoint.create({
      data: {
        userId: session.user.id,
        name: data.name,
        url: data.url,
        secret, // In a highly secure app, we'd encrypt this at rest
        events: data.events,
      }
    })

    revalidatePath("/dashboard/integrations")
    return { success: true }
  } catch (error) {
    console.error(error)
    return { error: "Failed to create webhook endpoint" }
  }
}

export async function updateWebhookEndpointAction(id: string, values: z.infer<typeof webhookSchema>) {
  const session = await auth()
  if (!session?.user?.id) return { error: "Unauthorized" }

  const validatedFields = webhookSchema.safeParse(values)
  if (!validatedFields.success) return { error: "Invalid fields" }

  const data = validatedFields.data

  const urlValidation = validateWebhookUrl(data.url)
  if (!urlValidation.valid) {
    return { error: urlValidation.error }
  }

  try {
    const endpoint = await prisma.webhookEndpoint.findUnique({ where: { id } })
    if (!endpoint || endpoint.userId !== session.user.id) return { error: "Forbidden" }

    await prisma.webhookEndpoint.update({
      where: { id },
      data: {
        name: data.name,
        url: data.url,
        events: data.events,
      }
    })

    revalidatePath("/dashboard/integrations")
    return { success: true }
  } catch (error) {
    console.error(error)
    return { error: "Failed to update webhook endpoint" }
  }
}

export async function toggleWebhookEndpointAction(id: string, active: boolean) {
  const session = await auth()
  if (!session?.user?.id) return { error: "Unauthorized" }

  try {
    const endpoint = await prisma.webhookEndpoint.findUnique({ where: { id } })
    if (!endpoint || endpoint.userId !== session.user.id) return { error: "Forbidden" }

    await prisma.webhookEndpoint.update({
      where: { id },
      data: { 
        active,
        disabledAt: active ? null : new Date()
      }
    })

    revalidatePath("/dashboard/integrations")
    return { success: true }
  } catch (error) {
    return { error: "Failed to toggle webhook endpoint" }
  }
}

export async function deleteWebhookEndpointAction(id: string) {
  const session = await auth()
  if (!session?.user?.id) return { error: "Unauthorized" }

  try {
    const endpoint = await prisma.webhookEndpoint.findUnique({ where: { id } })
    if (!endpoint || endpoint.userId !== session.user.id) return { error: "Forbidden" }

    await prisma.webhookEndpoint.delete({ where: { id } })

    revalidatePath("/dashboard/integrations")
    return { success: true }
  } catch (error) {
    return { error: "Failed to delete webhook endpoint" }
  }
}

export async function rotateWebhookSecretAction(id: string) {
  const session = await auth()
  if (!session?.user?.id) return { error: "Unauthorized" }

  try {
    const endpoint = await prisma.webhookEndpoint.findUnique({ where: { id } })
    if (!endpoint || endpoint.userId !== session.user.id) return { error: "Forbidden" }

    const newSecret = generateWebhookSecret()

    await prisma.webhookEndpoint.update({
      where: { id },
      data: { secret: newSecret }
    })

    revalidatePath("/dashboard/integrations")
    return { success: true }
  } catch (error) {
    return { error: "Failed to rotate webhook secret" }
  }
}

export async function sendTestWebhookAction(id: string) {
  const session = await auth()
  if (!session?.user?.id) return { error: "Unauthorized" }

  try {
    const endpoint = await prisma.webhookEndpoint.findUnique({ where: { id } })
    if (!endpoint || endpoint.userId !== session.user.id) return { error: "Forbidden" }

    await prisma.$transaction(async (tx) => {
      const event = await tx.outboxEvent.create({
        data: {
          eventType: "webhook.test",
          payload: JSON.stringify({ message: "This is a test event from Chronicle." }),
          status: "PENDING"
        }
      })
      
      // We manually bind the test event to this endpoint
      await tx.webhookDelivery.create({
        data: {
          endpointId: endpoint.id,
          eventId: event.id,
          status: "PENDING",
          nextAttemptAt: new Date()
        }
      })
    })

    return { success: true }
  } catch (error) {
    console.error(error)
    return { error: "Failed to send test webhook" }
  }
}

export async function retryWebhookDeliveryAction(deliveryId: string) {
  const session = await auth()
  if (!session?.user?.id) return { error: "Unauthorized" }

  try {
    const delivery = await prisma.webhookDelivery.findUnique({
      where: { id: deliveryId },
      include: { endpoint: true }
    })
    
    if (!delivery || delivery.endpoint.userId !== session.user.id) return { error: "Forbidden" }
    
    if (delivery.status === "SUCCESS") return { error: "Already successful" }

    await prisma.webhookDelivery.update({
      where: { id: deliveryId },
      data: {
        status: "PENDING",
        nextAttemptAt: new Date(),
        attemptCount: 0 // Reset attempt count for manual retry
      }
    })

    revalidatePath(`/dashboard/integrations/webhooks/${delivery.endpointId}`)
    return { success: true }
  } catch (error) {
    console.error(error)
    return { error: "Failed to retry delivery" }
  }
}
