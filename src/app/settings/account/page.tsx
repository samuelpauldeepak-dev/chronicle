import { auth } from "@/lib/auth"

export default async function AccountSettingsPage() {
  const session = await auth()

  return (
    <div className="max-w-2xl">
      <div className="mb-8 border-b border-border pb-6">
        <h2 className="text-2xl font-serif font-medium tracking-tight">Account Settings</h2>
        <p className="text-muted-foreground mt-1 text-sm">Manage your account credentials and security.</p>
      </div>
      
      <div className="space-y-8">
        <div>
          <h3 className="text-lg font-medium mb-4">Email Address</h3>
          <div className="bg-muted/50 p-4 rounded-md border border-border">
            <p className="text-sm font-medium mb-1">{session?.user?.email}</p>
            <p className="text-xs text-muted-foreground">
              Your email address is currently read-only to ensure account security. To change your email address, please contact support.
            </p>
          </div>
        </div>

        <div className="pt-6 border-t border-border">
          <h3 className="text-lg font-medium mb-4">Password</h3>
          <div className="bg-muted/50 p-4 rounded-md border border-border">
            <p className="text-sm font-medium mb-1">Password Authentication</p>
            <p className="text-xs text-muted-foreground">
              Password changes are currently managed through the secure login provider interface. If you need to reset your password, please sign out and use the &quot;Forgot Password&quot; link.
            </p>
          </div>
        </div>
        
        <div className="pt-6 border-t border-border">
          <h3 className="text-lg font-medium text-destructive mb-4">Danger Zone</h3>
          <div className="p-4 rounded-md border border-destructive/20 bg-destructive/5">
            <h4 className="text-sm font-medium text-destructive mb-1">Delete Account</h4>
            <p className="text-xs text-muted-foreground mb-4">
              Permanently delete your account and all of your articles. This action cannot be undone.
            </p>
            <button className="px-4 py-2 bg-destructive text-destructive-foreground text-sm font-medium rounded-md hover:bg-destructive/90 transition-colors">
              Delete Account
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
