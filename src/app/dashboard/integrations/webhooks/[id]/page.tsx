import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { redirect } from "next/navigation"
import Link from "next/link"
import { ChevronLeft } from "lucide-react"
import { WebhookDeliveryList } from "./webhook-delivery-list"

export default async function WebhookDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth()
  if (!session?.user) redirect("/login")

  const endpoint = await prisma.webhookEndpoint.findUnique({
    where: { id },
    include: {
      deliveries: {
        orderBy: { createdAt: "desc" },
        take: 50
      }
    }
  })

  if (!endpoint || endpoint.userId !== session.user.id) {
    redirect("/dashboard/integrations/webhooks")
  }

  // Calculate Health Metrics
  const totalDeliveries = endpoint.deliveries.length
  const successDeliveries = endpoint.deliveries.filter(d => d.status === "SUCCESS").length
  const healthRate = totalDeliveries > 0 ? Math.round((successDeliveries / totalDeliveries) * 100) : 100

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/integrations/webhooks" className="p-2 hover:bg-muted rounded-full transition-colors">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{endpoint.name}</h1>
          <p className="text-muted-foreground font-mono text-sm mt-1">{endpoint.url}</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="border border-border p-4 rounded-sm bg-background">
          <div className="text-sm font-medium text-muted-foreground mb-1">Status</div>
          <div className="text-lg font-bold flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full ${endpoint.active ? 'bg-green-500' : 'bg-destructive'}`}></span>
            {endpoint.active ? "Active" : "Disabled"}
          </div>
        </div>
        <div className="border border-border p-4 rounded-sm bg-background">
          <div className="text-sm font-medium text-muted-foreground mb-1">Health (Last 50)</div>
          <div className="text-lg font-bold">{healthRate}% Success</div>
        </div>
        <div className="border border-border p-4 rounded-sm bg-background">
          <div className="text-sm font-medium text-muted-foreground mb-1">Total Deliveries</div>
          <div className="text-lg font-bold">{totalDeliveries}</div>
        </div>
      </div>

      <div className="space-y-4 pt-4 border-t border-border">
        <h2 className="text-xl font-medium">Delivery History</h2>
        <WebhookDeliveryList deliveries={endpoint.deliveries} />
      </div>
    </div>
  )
}
