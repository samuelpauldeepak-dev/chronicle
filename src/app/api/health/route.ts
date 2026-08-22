import { NextResponse, NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { S3Client, ListObjectsV2Command } from "@aws-sdk/client-s3"

const R2_ACCOUNT_ID = process.env.R2_ACCOUNT_ID
const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID
const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY
const R2_BUCKET_NAME = process.env.R2_BUCKET_NAME

export async function GET(req: NextRequest) {
  const startTime = Date.now()
  const results = {
    database: { status: "unknown", latencyMs: 0, error: null as string | null },
    storage: { status: "unknown", latencyMs: 0, error: null as string | null },
    mcp: { status: "unknown", latencyMs: 0, error: null as string | null },
    webhooks: { status: "unknown", latencyMs: 0, error: null as string | null },
  }

  // 1. Neon DB Check (Execute a simple query to ensure the connection pool is alive)
  try {
    const dbStart = Date.now()
    await prisma.$queryRaw`SELECT 1`
    results.database.latencyMs = Date.now() - dbStart
    results.database.status = "healthy"
  } catch (error: any) {
    results.database.status = "unhealthy"
    results.database.error = error.message
  }

  // 2. Cloudflare R2 Check
  try {
    const storageStart = Date.now()
    if (R2_ACCOUNT_ID && R2_ACCESS_KEY_ID && R2_SECRET_ACCESS_KEY && R2_BUCKET_NAME) {
      const s3Client = new S3Client({
        region: "auto",
        endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
        credentials: {
          accessKeyId: R2_ACCESS_KEY_ID,
          secretAccessKey: R2_SECRET_ACCESS_KEY,
        },
      })
      const command = new ListObjectsV2Command({ Bucket: R2_BUCKET_NAME, MaxKeys: 1 })
      await s3Client.send(command)
      results.storage.latencyMs = Date.now() - storageStart
      results.storage.status = "healthy"
    } else {
      results.storage.status = "skipped"
      results.storage.error = "Missing R2 configuration"
    }
  } catch (error: any) {
    results.storage.status = "unhealthy"
    results.storage.error = error.message
  }

  // 3. MCP API Check
  try {
    const mcpStart = Date.now()
    const baseUrl = req.nextUrl.origin
    // We expect a 401 Unauthorized or 405 Method Not Allowed, which still indicates the route is awake.
    const mcpRes = await fetch(`${baseUrl}/api/mcp`, { method: 'POST', headers: { 'Content-Type': 'application/json' } })
    results.mcp.latencyMs = Date.now() - mcpStart
    results.mcp.status = mcpRes.ok || mcpRes.status === 401 || mcpRes.status === 405 || mcpRes.status === 400 ? "healthy" : "unhealthy"
    if (results.mcp.status === "unhealthy") results.mcp.error = `HTTP ${mcpRes.status}`
  } catch (error: any) {
    results.mcp.status = "unhealthy"
    results.mcp.error = error.message
  }

  // 4. Webhook Process Check
  try {
    const webhookStart = Date.now()
    const baseUrl = req.nextUrl.origin
    // Webhook route expects a GET. If it's localhost, it might process events. In prod it expects a CRON_SECRET.
    const webhookRes = await fetch(`${baseUrl}/api/webhooks/process`)
    results.webhooks.latencyMs = Date.now() - webhookStart
    // 200 (localhost) or 401 (missing cron secret in prod) are both signs of life
    results.webhooks.status = webhookRes.ok || webhookRes.status === 401 ? "healthy" : "unhealthy"
    if (results.webhooks.status === "unhealthy") results.webhooks.error = `HTTP ${webhookRes.status}`
  } catch (error: any) {
    results.webhooks.status = "unhealthy"
    results.webhooks.error = error.message
  }

  const isAllHealthy = Object.values(results).every(
    r => r.status === "healthy" || r.status === "skipped"
  )

  return NextResponse.json({
    status: isAllHealthy ? "ok" : "degraded",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    totalLatencyMs: Date.now() - startTime,
    services: results
  }, {
    status: isAllHealthy ? 200 : 503
  })
}
