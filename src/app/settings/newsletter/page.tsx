"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

export default function NewsletterSettingsPage() {
  const [isPending, setIsPending] = useState(false)
  const [subscribed, setSubscribed] = useState(true)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setIsPending(true)
    
    // Simulate API call
    setTimeout(() => {
      setIsPending(false)
      toast.success("Newsletter preferences saved successfully")
    }, 600)
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-8 border-b border-border pb-6">
        <h2 className="text-2xl font-serif font-medium tracking-tight">Newsletter</h2>
        <p className="text-muted-foreground mt-1 text-sm">Manage your subscription to the Chronicle editorial newsletter.</p>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="bg-muted/30 p-6 rounded-lg border border-border">
          <h3 className="text-lg font-medium mb-2 font-serif">Chronicle Weekly</h3>
          <p className="text-sm text-muted-foreground mb-6">
            Join thousands of readers who receive our curated selection of the week&apos;s best writing, delivered straight to your inbox every Sunday.
          </p>
          
          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input 
                type="radio" 
                name="newsletter" 
                checked={subscribed}
                onChange={() => setSubscribed(true)}
                className="h-4 w-4 text-primary focus:ring-primary border-border" 
              />
              <span className="text-sm font-medium">Subscribed</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input 
                type="radio" 
                name="newsletter" 
                checked={!subscribed}
                onChange={() => setSubscribed(false)}
                className="h-4 w-4 text-primary focus:ring-primary border-border" 
              />
              <span className="text-sm font-medium">Unsubscribed</span>
            </label>
          </div>
        </div>

        <div className="pt-6">
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center justify-center rounded-full bg-primary px-8 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 transition-colors"
          >
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save newsletter preference
          </button>
        </div>
      </form>
    </div>
  )
}
