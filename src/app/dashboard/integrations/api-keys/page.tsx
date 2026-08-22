import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { redirect } from "next/navigation"
import { ApiKeysManager } from "./api-keys-manager"

export default async function ApiKeysPage() {
  const session = await auth()
  if (!session?.user) redirect("/login")

  const keys = await prisma.apiKey.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      keyPrefix: true,
      createdAt: true,
      revokedAt: true,
      lastUsedAt: true,
      scopes: true,
    }
  })

  return (
    <div className="space-y-6 max-w-4xl">
      <ApiKeysManager existingKeys={keys} />
    </div>
  )
}
