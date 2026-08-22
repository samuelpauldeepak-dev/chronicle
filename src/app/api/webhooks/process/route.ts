import { NextRequest, NextResponse } from "next/server"
import { processOutboxEvents, deliverWebhooks } from "@/services/webhook"

// Protect this route in production, e.g., with a secret header from Vercel Cron.
export async function GET(req: NextRequest) {
  const authHeader = req.headers.get('authorization')
  
  // A simple cron secret check (in production this should be a strong secret)
  // For safety, allow localhost without auth or a valid CRON_SECRET
  const isLocalhost = req.nextUrl.hostname === 'localhost' || req.nextUrl.hostname === '127.0.0.1'
  const validSecret = process.env.CRON_SECRET ? `Bearer ${process.env.CRON_SECRET}` : null
  
  if (!isLocalhost && validSecret && authHeader !== validSecret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const eventsProcessed = await processOutboxEvents()
    const deliveriesAttempted = await deliverWebhooks()

    return NextResponse.json({ 
      success: true, 
      eventsProcessed, 
      deliveriesAttempted,
      timestamp: new Date().toISOString()
    })
  } catch (error: any) {
    console.error("Webhook processing error:", error)
    return NextResponse.json({ error: "Failed to process webhooks", details: error.message }, { status: 500 })
  }
}
