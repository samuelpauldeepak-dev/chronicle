import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import Link from "next/link"

export default async function SettingsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()
  if (!session?.user) redirect("/login")

  return (
    <div className="container mx-auto px-4 py-12 md:py-16 max-w-5xl">
      <div className="mb-10 pb-6 border-b border-border">
        <h1 className="text-3xl font-serif font-medium tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-2">Manage your account settings and preferences.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-12">
        <aside className="w-full md:w-64 shrink-0">
          <nav className="flex flex-row md:flex-col gap-2 overflow-x-auto pb-4 md:pb-0 scrollbar-none">
            <Link 
              href="/settings/profile" 
              className="px-4 py-2 rounded-md hover:bg-muted font-medium text-sm transition-colors whitespace-nowrap"
            >
              Profile
            </Link>
            <Link 
              href="/settings/account" 
              className="px-4 py-2 rounded-md hover:bg-muted font-medium text-sm transition-colors whitespace-nowrap"
            >
              Account
            </Link>
            <Link 
              href="/settings/appearance" 
              className="px-4 py-2 rounded-md hover:bg-muted font-medium text-sm transition-colors whitespace-nowrap"
            >
              Appearance
            </Link>
            <Link 
              href="/settings/notifications" 
              className="px-4 py-2 rounded-md hover:bg-muted font-medium text-sm transition-colors whitespace-nowrap"
            >
              Notifications
            </Link>
            <Link 
              href="/settings/newsletter" 
              className="px-4 py-2 rounded-md hover:bg-muted font-medium text-sm transition-colors whitespace-nowrap"
            >
              Newsletter
            </Link>
          </nav>
        </aside>

        <div className="flex-1 min-w-0">
          {children}
        </div>
      </div>
    </div>
  )
}
