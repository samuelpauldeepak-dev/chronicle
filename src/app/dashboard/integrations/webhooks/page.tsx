import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { redirect } from "next/navigation"
import { WebhooksManager } from "./webhooks-manager"
import Link from "next/link"

export default async function WebhooksPage() {
  const session = await auth()
  if (!session?.user) redirect("/login")

  const endpoints = await prisma.webhookEndpoint.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      deliveries: {
        orderBy: { createdAt: "desc" },
        take: 5
      }
    }
  })

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Webhooks</h1>
          <p className="text-neutral-500">Manage outbound event notifications.</p>
        </div>
        <Link href="/dashboard/integrations" className="text-sm text-muted-foreground hover:underline">
          &larr; Back to Integrations
        </Link>
      </div>

      <WebhooksManager existingEndpoints={endpoints} />
    </div>
  )
}
