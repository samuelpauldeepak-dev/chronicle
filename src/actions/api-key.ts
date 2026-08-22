"use server"

import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { randomBytes, createHash } from "crypto"
import { revalidatePath } from "next/cache"

export async function createApiKeyAction(name: string, scopes?: string[]) {
  const session = await auth()
  if (!session?.user?.id) return { error: "Unauthorized" }

  if (!name || name.trim() === "") {
    return { error: "Name is required" }
  }

  try {
    // Generate secure random key
    const rawKey = randomBytes(32).toString("hex")
    const keyPrefix = rawKey.substring(0, 8)
    const secretPart = rawKey.substring(8)
    
    // Create the full token to show to user once
    const fullToken = `pub_${keyPrefix}_${secretPart}`
    
    // Hash the token for storage
    const keyHash = createHash("sha256").update(fullToken).digest("hex")

    await prisma.apiKey.create({
      data: {
        userId: session.user.id,
        name,
        keyPrefix: `pub_${keyPrefix}`,
        keyHash,
        scopes: scopes && scopes.length > 0 ? scopes.join(",") : null,
      }
    })

    revalidatePath("/dashboard/api-keys")
    // We return the plaintext token here, it must be shown to the user exactly once
    return { success: true, token: fullToken }
  } catch (error) {
    console.error(error)
    return { error: "Failed to create API key" }
  }
}

export async function revokeApiKeyAction(id: string) {
  const session = await auth()
  if (!session?.user?.id) return { error: "Unauthorized" }

  const apiKey = await prisma.apiKey.findUnique({ where: { id } })
  if (!apiKey || apiKey.userId !== session.user.id) return { error: "Not found or forbidden" }

  try {
    await prisma.apiKey.update({
      where: { id },
      data: { revokedAt: new Date() }
    })
    revalidatePath("/dashboard/api-keys")
    return { success: true }
  } catch (error) {
    return { error: "Failed to revoke key" }
  }
}
