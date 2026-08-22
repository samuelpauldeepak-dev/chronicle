import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowRight, Key, Webhook, Activity, Code, ActivitySquare } from "lucide-react"

export default async function IntegrationsOverviewPage() {
  const session = await auth()
  if (!session?.user?.id) redirect("/login")
  
  const userId = session.user.id

  const [
    apiKeysCount,
    webhooksCount,
    recentActivityCount
  ] = await Promise.all([
    prisma.apiKey.count({ where: { userId, revokedAt: null } }),
    prisma.webhookEndpoint.count({ where: { userId, active: true } }),
    prisma.integrationActivity.count({ 
      where: { 
        actorId: userId,
        createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
      }
    })
  ])

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Integrations</h1>
        <p className="text-muted-foreground">Manage your developer platform tools, API keys, and webhooks.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Active API Keys</CardTitle>
            <Key className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{apiKeysCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Keys available for REST and MCP access</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">Active Webhooks</CardTitle>
            <Webhook className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{webhooksCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Endpoints receiving realtime events</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">24h Activity</CardTitle>
            <Activity className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{recentActivityCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Total integration events logged</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Link href="/dashboard/integrations/api-keys" className="group block">
          <Card className="h-full transition-colors hover:border-foreground/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Key className="w-5 h-5" />
                API Keys
              </CardTitle>
              <CardDescription>Create and manage API keys to authenticate with Chronicle's developer interfaces.</CardDescription>
            </CardHeader>
            <CardContent className="flex justify-end">
              <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors" />
            </CardContent>
          </Card>
        </Link>
        
        <Link href="/dashboard/integrations/mcp" className="group block">
          <Card className="h-full transition-colors hover:border-foreground/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Code className="w-5 h-5" />
                Model Context Protocol
              </CardTitle>
              <CardDescription>Connect AI assistants to your Chronicle workspace via MCP Server.</CardDescription>
            </CardHeader>
            <CardContent className="flex justify-end">
              <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors" />
            </CardContent>
          </Card>
        </Link>
        
        <Link href="/dashboard/integrations/webhooks" className="group block">
          <Card className="h-full transition-colors hover:border-foreground/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Webhook className="w-5 h-5" />
                Webhooks
              </CardTitle>
              <CardDescription>Configure endpoints to receive realtime HTTP payloads when articles change.</CardDescription>
            </CardHeader>
            <CardContent className="flex justify-end">
              <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors" />
            </CardContent>
          </Card>
        </Link>
        
        <Link href="/dashboard/integrations/activity" className="group block">
          <Card className="h-full transition-colors hover:border-foreground/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ActivitySquare className="w-5 h-5" />
                Audit Activity
              </CardTitle>
              <CardDescription>View a complete, traceable log of all API, Webhook, and MCP interactions.</CardDescription>
            </CardHeader>
            <CardContent className="flex justify-end">
              <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors" />
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  )
}
