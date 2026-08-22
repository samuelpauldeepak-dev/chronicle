import Link from "next/link"

export default function DevelopersLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="border-b border-border bg-background sticky top-0 z-10">
        <div className="container mx-auto px-4 h-14 flex items-center justify-between max-w-6xl">
          <Link href="/" className="font-serif font-bold text-xl tracking-tight">
            Chronicle <span className="font-sans font-normal text-muted-foreground text-sm ml-2">Developer Docs</span>
          </Link>
          <nav className="flex items-center gap-6 text-sm font-medium">
            <Link href="/dashboard/integrations" className="text-muted-foreground hover:text-foreground transition-colors">
              Dashboard
            </Link>
          </nav>
        </div>
      </header>
      
      <div className="flex-1 container mx-auto px-4 py-8 max-w-6xl flex flex-col md:flex-row gap-8">
        <aside className="w-full md:w-56 shrink-0 md:sticky md:top-20 self-start">
          <nav className="flex flex-col gap-1">
            <div className="font-semibold text-sm mb-2 mt-4 text-foreground/80">Getting Started</div>
            <Link href="/developers" className="px-3 py-1.5 text-sm rounded-sm hover:bg-muted/50 transition-colors">
              Introduction
            </Link>
            
            <div className="font-semibold text-sm mb-2 mt-6 text-foreground/80">Integration Types</div>
            <Link href="/developers/api" className="px-3 py-1.5 text-sm rounded-sm hover:bg-muted/50 transition-colors">
              REST API
            </Link>
            <Link href="/developers/webhooks" className="px-3 py-1.5 text-sm rounded-sm hover:bg-muted/50 transition-colors">
              Webhooks
            </Link>
            <Link href="/developers/mcp" className="px-3 py-1.5 text-sm rounded-sm hover:bg-muted/50 transition-colors">
              MCP Server
            </Link>
            
            <div className="font-semibold text-sm mb-2 mt-6 text-foreground/80">Resources</div>
            <a href="https://github.com" target="_blank" className="px-3 py-1.5 text-sm rounded-sm hover:bg-muted/50 transition-colors flex items-center justify-between">
              Client SDKs ↗
            </a>
            <a href="https://modelcontextprotocol.io" target="_blank" className="px-3 py-1.5 text-sm rounded-sm hover:bg-muted/50 transition-colors flex items-center justify-between">
              MCP Spec ↗
            </a>
          </nav>
        </aside>
        <main className="flex-1 min-w-0 prose prose-neutral dark:prose-invert max-w-3xl">
          {children}
        </main>
      </div>
    </div>
  )
}
