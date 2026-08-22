import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Activity } from "lucide-react"

export default async function UsageMetricsPage() {
  const session = await auth()
  if (!session?.user) redirect("/login")
  
  const userId = session.user.id

  // 1. Aggregate activity by source in the last 30 days
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
  
  const sourceAggregates = await prisma.integrationActivity.groupBy({
    by: ['source', 'status'],
    where: {
      actorId: userId,
      createdAt: { gte: thirtyDaysAgo }
    },
    _count: {
      id: true
    }
  })

  // 2. Format the aggregates
  const stats = {
    REST_API: { success: 0, failed: 0 },
    MCP: { success: 0, failed: 0 },
    WEB_UI: { success: 0, failed: 0 },
    SYSTEM: { success: 0, failed: 0 },
  }

  sourceAggregates.forEach(agg => {
    const src = agg.source as keyof typeof stats
    if (stats[src]) {
      if (agg.status === "SUCCESS") stats[src].success += agg._count.id
      else stats[src].failed += agg._count.id
    }
  })

  const totalRest = stats.REST_API.success + stats.REST_API.failed
  const totalMcp = stats.MCP.success + stats.MCP.failed

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Usage Metrics</h1>
        <p className="text-muted-foreground">Aggregated usage statistics for your API and MCP integrations (Last 30 days).</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2">
              <BarChart className="w-5 h-5 text-muted-foreground" />
              REST API Usage
            </CardTitle>
            <CardDescription>Requests made to the /api/v1 endpoints</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-2 mt-4">
              <div className="text-4xl font-bold">{totalRest}</div>
              <div className="text-sm text-muted-foreground mb-1">requests</div>
            </div>
            
            <div className="mt-6 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-green-600 font-medium">Successful</span>
                <span>{stats.REST_API.success}</span>
              </div>
              <div className="w-full bg-muted rounded-full h-1.5">
                <div className="bg-green-500 h-1.5 rounded-full" style={{ width: totalRest > 0 ? `${(stats.REST_API.success / totalRest) * 100}%` : '0%' }}></div>
              </div>
              
              <div className="flex justify-between text-sm mt-4">
                <span className="text-destructive font-medium">Failed</span>
                <span>{stats.REST_API.failed}</span>
              </div>
              <div className="w-full bg-muted rounded-full h-1.5">
                <div className="bg-destructive h-1.5 rounded-full" style={{ width: totalRest > 0 ? `${(stats.REST_API.failed / totalRest) * 100}%` : '0%' }}></div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-muted-foreground" />
              MCP Invocations
            </CardTitle>
            <CardDescription>Tool calls executed by AI agents</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-2 mt-4">
              <div className="text-4xl font-bold">{totalMcp}</div>
              <div className="text-sm text-muted-foreground mb-1">invocations</div>
            </div>
            
            <div className="mt-6 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-green-600 font-medium">Successful</span>
                <span>{stats.MCP.success}</span>
              </div>
              <div className="w-full bg-muted rounded-full h-1.5">
                <div className="bg-green-500 h-1.5 rounded-full" style={{ width: totalMcp > 0 ? `${(stats.MCP.success / totalMcp) * 100}%` : '0%' }}></div>
              </div>
              
              <div className="flex justify-between text-sm mt-4">
                <span className="text-destructive font-medium">Failed</span>
                <span>{stats.MCP.failed}</span>
              </div>
              <div className="w-full bg-muted rounded-full h-1.5">
                <div className="bg-destructive h-1.5 rounded-full" style={{ width: totalMcp > 0 ? `${(stats.MCP.failed / totalMcp) * 100}%` : '0%' }}></div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Usage Limits</CardTitle>
          <CardDescription>Your current subscription tier limits</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="p-4 border border-border rounded-sm bg-muted/20">
            <p className="text-sm text-muted-foreground">
              You are currently on the <span className="font-semibold text-foreground">Free Tier</span>, which provides unlimited REST API and MCP usage during the beta period. 
              Rate limits may be applied if usage degrades overall platform performance.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
