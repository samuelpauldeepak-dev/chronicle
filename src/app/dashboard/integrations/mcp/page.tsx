import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { prisma } from "@/lib/prisma"

export default async function MCPConfigurationPage() {
  const session = await auth()
  if (!session?.user?.id) redirect("/login")
  
  const userId = session.user.id
  
  // Calculate usage stats
  const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000)
  
  const recentInvocations = await prisma.integrationActivity.count({
    where: {
      actorId: userId,
      source: "MCP",
      createdAt: { gte: twentyFourHoursAgo }
    }
  })

  const failedInvocations = await prisma.integrationActivity.count({
    where: {
      actorId: userId,
      source: "MCP",
      status: "FAILED",
      createdAt: { gte: twentyFourHoursAgo }
    }
  })

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Model Context Protocol</h1>
        <p className="text-muted-foreground">Configure AI agents to connect to your Chronicle workspace.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Endpoint Details</CardTitle>
            <CardDescription>Connection parameters for your MCP clients</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="text-sm font-medium mb-1">Server URL</div>
              <div className="bg-muted p-2 rounded-sm text-sm font-mono break-all">
                https://yourdomain.com/api/mcp
              </div>
            </div>
            <div>
              <div className="text-sm font-medium mb-1">Transport Type</div>
              <div className="text-sm">Stateless Streamable HTTP (Vercel-compatible)</div>
            </div>
            <div>
              <div className="text-sm font-medium mb-1">Authentication</div>
              <div className="text-sm">Bearer Token (Requires an API key with <code>mcp:access</code> scope)</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>24h Analytics</CardTitle>
            <CardDescription>Recent tool invocations by MCP clients</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b border-border">
              <div className="text-sm">Total Invocations</div>
              <div className="font-bold">{recentInvocations}</div>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-border">
              <div className="text-sm">Failed Invocations</div>
              <div className="font-bold text-destructive">{failedInvocations}</div>
            </div>
            <div className="flex justify-between items-center py-2">
              <div className="text-sm">Success Rate</div>
              <div className="font-bold">
                {recentInvocations > 0 
                  ? `${Math.round(((recentInvocations - failedInvocations) / recentInvocations) * 100)}%` 
                  : "N/A"}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Available Tools</CardTitle>
          <CardDescription>The tools exposed to MCP clients</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="border border-border rounded-sm overflow-hidden text-sm">
              <div className="grid grid-cols-12 bg-muted p-3 font-medium border-b border-border hidden md:grid">
                <div className="col-span-4">Tool Name</div>
                <div className="col-span-5">Description</div>
                <div className="col-span-3">Required Scope</div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-12 p-3 border-b border-border items-center gap-2">
                <div className="md:col-span-4 font-mono text-xs">chronicle_list_articles</div>
                <div className="md:col-span-5 text-muted-foreground text-xs">List articles with optional filters</div>
                <div className="md:col-span-3"><span className="bg-secondary border border-border px-1.5 py-0.5 rounded-sm text-xs">articles:read</span></div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-12 p-3 border-b border-border items-center gap-2">
                <div className="md:col-span-4 font-mono text-xs">chronicle_get_article</div>
                <div className="md:col-span-5 text-muted-foreground text-xs">Retrieve a specific article by ID or slug</div>
                <div className="md:col-span-3"><span className="bg-secondary border border-border px-1.5 py-0.5 rounded-sm text-xs">articles:read</span></div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-12 p-3 border-b border-border items-center gap-2">
                <div className="md:col-span-4 font-mono text-xs">chronicle_search_articles</div>
                <div className="md:col-span-5 text-muted-foreground text-xs">Search published articles</div>
                <div className="md:col-span-3"><span className="bg-secondary border border-border px-1.5 py-0.5 rounded-sm text-xs">articles:read</span></div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-12 p-3 border-b border-border items-center gap-2">
                <div className="md:col-span-4 font-mono text-xs">chronicle_list_tags</div>
                <div className="md:col-span-5 text-muted-foreground text-xs">List all tags in Chronicle</div>
                <div className="md:col-span-3"><span className="bg-secondary border border-border px-1.5 py-0.5 rounded-sm text-xs">articles:read</span></div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-12 p-3 border-b border-border items-center gap-2">
                <div className="md:col-span-4 font-mono text-xs">chronicle_create_article</div>
                <div className="md:col-span-5 text-muted-foreground text-xs">Create a new draft article</div>
                <div className="md:col-span-3"><span className="bg-secondary border border-border px-1.5 py-0.5 rounded-sm text-xs">articles:write</span></div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-12 p-3 border-b border-border items-center gap-2">
                <div className="md:col-span-4 font-mono text-xs">chronicle_update_article</div>
                <div className="md:col-span-5 text-muted-foreground text-xs">Update an existing article</div>
                <div className="md:col-span-3"><span className="bg-secondary border border-border px-1.5 py-0.5 rounded-sm text-xs">articles:write</span></div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-12 p-3 border-b border-border items-center gap-2">
                <div className="md:col-span-4 font-mono text-xs">chronicle_publish_article</div>
                <div className="md:col-span-5 text-muted-foreground text-xs">Publish an existing draft article</div>
                <div className="md:col-span-3"><span className="bg-secondary border border-border px-1.5 py-0.5 rounded-sm text-xs">articles:write</span></div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-12 p-3 border-b border-border items-center gap-2">
                <div className="md:col-span-4 font-mono text-xs">chronicle_unpublish_article</div>
                <div className="md:col-span-5 text-muted-foreground text-xs">Unpublish an existing article back to draft</div>
                <div className="md:col-span-3"><span className="bg-secondary border border-border px-1.5 py-0.5 rounded-sm text-xs">articles:write</span></div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-12 p-3 items-center gap-2">
                <div className="md:col-span-4 font-mono text-xs">chronicle_delete_article</div>
                <div className="md:col-span-5 text-muted-foreground text-xs">Delete an article</div>
                <div className="md:col-span-3"><span className="bg-secondary border border-border px-1.5 py-0.5 rounded-sm text-xs">articles:write</span></div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Configuration Example (Claude Desktop)</CardTitle>
          <CardDescription>Add this to your <code>claude_desktop_config.json</code> to connect to Chronicle</CardDescription>
        </CardHeader>
        <CardContent>
          <pre className="bg-muted p-4 rounded-sm text-xs overflow-x-auto text-foreground font-mono border border-border">
{`{
  "mcpServers": {
    "chronicle": {
      "command": "node",
      "args": [
        "path/to/proxy-script.js"
      ],
      "env": {
        "CHRONICLE_API_KEY": "pub_your_api_key_here"
      }
    }
  }
}`}
          </pre>
          <p className="text-sm text-muted-foreground mt-4">
            Note: Since Chronicle uses a stateless HTTP transport, you'll need a small proxy script to bridge standard stdio MCP to Chronicle's HTTP endpoint. See the <a href="/developers/mcp" className="text-primary underline underline-offset-4" target="_blank">Developer Documentation</a> for details.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
