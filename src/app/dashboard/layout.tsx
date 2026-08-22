import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import { LogoutButton } from "./logout-button"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()
  
  if (!session?.user) {
    redirect("/login")
  }

  return (
    <div className="flex flex-col min-h-screen">
      <div className="border-b border-border bg-background">
        <div className="container mx-auto px-4 h-14 flex items-center justify-between">
          <nav className="flex items-center gap-6 text-sm font-medium">
            <Link href="/dashboard" className="text-foreground/70 hover:text-foreground transition-colors">
              Stories
            </Link>
            <Link href="/dashboard/integrations" className="text-foreground/70 hover:text-foreground transition-colors">
              Integrations
            </Link>
          </nav>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground hidden sm:inline-block">
              {session.user.email}
            </span>
            <LogoutButton />
          </div>
        </div>
      </div>
      
      <main className="flex-1 container mx-auto px-4 py-12 md:py-16 max-w-5xl">
        {children}
      </main>
    </div>
  )
}
