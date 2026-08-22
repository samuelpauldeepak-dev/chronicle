import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { redirect } from "next/navigation"
import { CheckCircle, XCircle, Search, Filter } from "lucide-react"

export default async function ActivityLogPage({
  searchParams
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const params = await searchParams;
  const session = await auth()
  if (!session?.user) redirect("/login")
  
  const sourceFilter = params.source as string | undefined
  const apiKeyFilter = params.apiKeyId as string | undefined
  
  // Build query
  const where: any = { actorId: session.user.id }
  if (sourceFilter) where.source = sourceFilter
  if (apiKeyFilter) where.apiKeyId = apiKeyFilter

  const activities = await prisma.integrationActivity.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 100
  })

  // Fetch api keys for mapping names
  const apiKeys = await prisma.apiKey.findMany({
    where: { userId: session.user.id },
    select: { id: true, name: true }
  })
  const apiKeyMap = Object.fromEntries(apiKeys.map(k => [k.id, k.name]))

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Audit Activity</h1>
        <p className="text-muted-foreground">A unified log of all API, Webhook, MCP, and System interactions.</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between border border-border p-4 rounded-sm bg-muted/20">
        <div className="flex items-center gap-2 text-sm">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <span className="font-medium">Filters:</span>
          
          <a href="/dashboard/integrations/activity" className={`px-2 py-1 rounded-sm ${!sourceFilter && !apiKeyFilter ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}>
            All
          </a>
          <a href="/dashboard/integrations/activity?source=REST_API" className={`px-2 py-1 rounded-sm ${sourceFilter === "REST_API" ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}>
            REST API
          </a>
          <a href="/dashboard/integrations/activity?source=MCP" className={`px-2 py-1 rounded-sm ${sourceFilter === "MCP" ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}>
            MCP
          </a>
          <a href="/dashboard/integrations/activity?source=SYSTEM" className={`px-2 py-1 rounded-sm ${sourceFilter === "SYSTEM" ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}>
            System
          </a>
          <a href="/dashboard/integrations/activity?source=WEB_UI" className={`px-2 py-1 rounded-sm ${sourceFilter === "WEB_UI" ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}>
            Web UI
          </a>
        </div>
        
        <div className="text-sm text-muted-foreground">
          Showing last {activities.length} events
        </div>
      </div>

      <div className="border border-border rounded-sm overflow-hidden bg-background divide-y divide-border">
        {activities.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">No activity found matching the criteria.</div>
        ) : (
          activities.map(activity => (
            <div key={activity.id} className="p-4 flex flex-col gap-2">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  {activity.status === "SUCCESS" ? (
                    <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-destructive mt-0.5 shrink-0" />
                  )}
                  <div>
                    <div className="font-medium text-sm">
                      {activity.action}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span>{new Date(activity.createdAt).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                      
                      <span className="bg-muted px-1.5 py-0.5 rounded-sm">
                        {activity.source} {activity.mcpTool ? `• ${activity.mcpTool}` : ""}
                      </span>
                      
                      {activity.apiKeyId && apiKeyMap[activity.apiKeyId] && (
                        <span className="flex items-center gap-1">
                          Key: <span className="font-medium">{apiKeyMap[activity.apiKeyId]}</span>
                        </span>
                      )}
                      
                      {activity.actorType === "SYSTEM" && (
                        <span className="text-orange-500 bg-orange-500/10 px-1.5 py-0.5 rounded-sm">System Action</span>
                      )}
                    </div>
                  </div>
                </div>
                
                {activity.correlationId && (
                  <div className="text-[10px] font-mono text-muted-foreground truncate max-w-[100px] sm:max-w-[150px]">
                    {activity.correlationId}
                  </div>
                )}
              </div>
              
              {activity.safeMetadata && activity.safeMetadata !== "{}" && (
                <div className="ml-7 mt-2 bg-muted/30 p-2 rounded-sm border border-border/50 text-xs font-mono overflow-x-auto text-muted-foreground">
                  {(() => {
                    try {
                      return JSON.stringify(JSON.parse(activity.safeMetadata), null, 2)
                    } catch {
                      return activity.safeMetadata
                    }
                  })()}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}
