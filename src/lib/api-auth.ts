import { prisma } from "@/lib/prisma"
import { createHash } from "crypto"
import { auth } from "@/lib/auth"

export async function validateApiRequest(request: Request, requiredScope?: string) {
  const authHeader = request.headers.get("Authorization")
  
  // PATH 2: Third-Party / Machine-to-Machine Access (API Key)
  if (authHeader && authHeader.startsWith("Bearer pub_")) {
    const token = authHeader.split(" ")[1]
    const keyHash = createHash("sha256").update(token).digest("hex")

    try {
      const apiKey = await prisma.apiKey.findUnique({
        where: { keyHash },
        include: { user: true }
      })

      if (!apiKey) {
        return { error: "Invalid API key" }
      }

      if (apiKey.revokedAt) {
        return { error: "API key has been revoked" }
      }

      if (apiKey.expiresAt && apiKey.expiresAt < new Date()) {
        return { error: "API key has expired" }
      }

      if (requiredScope) {
        if (!apiKey.scopes) return { error: "Missing required scope" }
        const hasScope = apiKey.scopes.split(',').map(s => s.trim()).includes(requiredScope)
        if (!hasScope) return { error: `Missing required scope: ${requiredScope}` }
      }

      // Update last used
      await prisma.apiKey.update({
        where: { id: apiKey.id },
        data: { lastUsedAt: new Date() }
      })

      return { 
        user: apiKey.user, 
        apiKey: { 
          id: apiKey.id, 
          name: apiKey.name 
        },
        source: "API_KEY" as const
      }
    } catch (error) {
      console.error("API Key validation error:", error)
      return { error: "Internal server error" }
    }
  }

  // PATH 1: Website / Frontend Access (Auth.js Session)
  try {
    const session = await auth()
    if (session?.user?.id) {
      // Fetch the full user to ensure we have the latest status/role
      const user = await prisma.user.findUnique({
        where: { id: session.user.id }
      })

      if (!user) {
         return { error: "User not found" }
      }

      if (user.status === "SUSPENDED") {
         return { error: "User account is suspended" }
      }

      return {
        user,
        apiKey: null,
        source: "WEB_SESSION" as const
      }
    }
  } catch (error) {
     console.error("Session validation error:", error)
     return { error: "Internal server error" }
  }

  // If neither auth method provided valid credentials
  return { error: "Missing or invalid Authentication" }
}
