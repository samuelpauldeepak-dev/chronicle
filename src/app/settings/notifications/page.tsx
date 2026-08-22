"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

export default function NotificationsSettingsPage() {
  const [isPending, setIsPending] = useState(false)

  // In a real app, these would come from the server
  const [prefs, setPrefs] = useState({
    productUpdates: true,
    securityAlerts: true,
    weeklyDigest: false,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setIsPending(true)
    
    // Simulate API call
    setTimeout(() => {
      setIsPending(false)
      toast.success("Notification preferences saved successfully")
    }, 600)
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-8 border-b border-border pb-6">
        <h2 className="text-2xl font-serif font-medium tracking-tight">Notifications</h2>
        <p className="text-muted-foreground mt-1 text-sm">Configure how you receive alerts and updates.</p>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <input 
              type="checkbox" 
              id="productUpdates"
              checked={prefs.productUpdates}
              onChange={(e) => setPrefs({...prefs, productUpdates: e.target.checked})}
              className="mt-1 h-4 w-4 rounded border-border text-primary focus:ring-primary"
            />
            <div>
              <label htmlFor="productUpdates" className="text-sm font-medium cursor-pointer">Product Updates</label>
              <p className="text-xs text-muted-foreground">Receive emails about new features, improvements, and platform changes.</p>
            </div>
          </div>
          
          <div className="flex items-start gap-3">
            <input 
              type="checkbox" 
              id="securityAlerts"
              checked={prefs.securityAlerts}
              onChange={(e) => setPrefs({...prefs, securityAlerts: e.target.checked})}
              disabled
              className="mt-1 h-4 w-4 rounded border-border text-primary focus:ring-primary opacity-50"
            />
            <div>
              <label htmlFor="securityAlerts" className="text-sm font-medium opacity-50 cursor-not-allowed">Security Alerts</label>
              <p className="text-xs text-muted-foreground opacity-50">Critical security and account notifications. This cannot be disabled.</p>
            </div>
          </div>
          
          <div className="flex items-start gap-3">
            <input 
              type="checkbox" 
              id="weeklyDigest"
              checked={prefs.weeklyDigest}
              onChange={(e) => setPrefs({...prefs, weeklyDigest: e.target.checked})}
              className="mt-1 h-4 w-4 rounded border-border text-primary focus:ring-primary"
            />
            <div>
              <label htmlFor="weeklyDigest" className="text-sm font-medium cursor-pointer">Weekly Digest</label>
              <p className="text-xs text-muted-foreground">A weekly email summarizing top stories and activity on your profile.</p>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-border">
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center justify-center rounded-full bg-primary px-8 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 transition-colors"
          >
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save preferences
          </button>
        </div>
      </form>
    </div>
  )
}
