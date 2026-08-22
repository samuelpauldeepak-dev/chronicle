import Link from "next/link"

export default function IntegrationsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col md:flex-row gap-8">
      <aside className="w-full md:w-64 shrink-0">
        <nav className="flex flex-col gap-2">
          <Link href="/dashboard/integrations" className="px-3 py-2 text-sm font-medium rounded-md hover:bg-muted/50 transition-colors">
            Overview
          </Link>
          <Link href="/dashboard/integrations/api-keys" className="px-3 py-2 text-sm font-medium rounded-md hover:bg-muted/50 transition-colors">
            API Keys
          </Link>
          <Link href="/dashboard/integrations/mcp" className="px-3 py-2 text-sm font-medium rounded-md hover:bg-muted/50 transition-colors">
            MCP Configuration
          </Link>
          <Link href="/dashboard/integrations/webhooks" className="px-3 py-2 text-sm font-medium rounded-md hover:bg-muted/50 transition-colors">
            Webhooks
          </Link>
          <Link href="/dashboard/integrations/activity" className="px-3 py-2 text-sm font-medium rounded-md hover:bg-muted/50 transition-colors">
            Audit Activity
          </Link>
          <Link href="/dashboard/integrations/usage" className="px-3 py-2 text-sm font-medium rounded-md hover:bg-muted/50 transition-colors">
            Usage Metrics
          </Link>
          <div className="my-2 border-t border-border"></div>
          <Link href="/developers" target="_blank" className="px-3 py-2 text-sm font-medium rounded-md hover:bg-muted/50 text-muted-foreground transition-colors">
            Developer Docs ↗
          </Link>
        </nav>
      </aside>
      <div className="flex-1 min-w-0">
        {children}
      </div>
    </div>
  )
}
