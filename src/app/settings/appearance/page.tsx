"use client"

import { useTheme } from "next-themes"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import { Monitor, Moon, Sun } from "lucide-react"

export default function AppearanceSettingsPage() {
  const [mounted, setMounted] = useState(false)
  const { theme, setTheme } = useTheme()

  // Avoid hydration mismatch
  useEffect(() => {
    // eslint-disable-next-line
    setMounted(true)
  }, [])

  if (!mounted) {
    return null
  }

  const handleThemeChange = (newTheme: string) => {
    setTheme(newTheme)
    toast.success(`Appearance updated to ${newTheme} mode.`)
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-8 border-b border-border pb-6">
        <h2 className="text-2xl font-serif font-medium tracking-tight">Appearance</h2>
        <p className="text-muted-foreground mt-1 text-sm">Customize how Chronicle looks on your device.</p>
      </div>

      <div className="space-y-6">
        <div>
          <h3 className="text-sm font-medium mb-4">Theme</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            
            <button 
              onClick={() => handleThemeChange("light")}
              className={`flex flex-col items-center justify-center p-6 rounded-lg border-2 transition-all ${theme === 'light' ? 'border-primary bg-primary/5' : 'border-border hover:border-border/80 bg-card'}`}
            >
              <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-4">
                <Sun className="h-6 w-6 text-slate-900" />
              </div>
              <span className="font-medium text-sm">Light</span>
            </button>

            <button 
              onClick={() => handleThemeChange("dark")}
              className={`flex flex-col items-center justify-center p-6 rounded-lg border-2 transition-all ${theme === 'dark' ? 'border-primary bg-primary/5' : 'border-border hover:border-border/80 bg-card'}`}
            >
              <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center mb-4">
                <Moon className="h-6 w-6 text-slate-100" />
              </div>
              <span className="font-medium text-sm">Dark</span>
            </button>

            <button 
              onClick={() => handleThemeChange("system")}
              className={`flex flex-col items-center justify-center p-6 rounded-lg border-2 transition-all ${theme === 'system' ? 'border-primary bg-primary/5' : 'border-border hover:border-border/80 bg-card'}`}
            >
              <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-4">
                <Monitor className="h-6 w-6 text-foreground" />
              </div>
              <span className="font-medium text-sm">System</span>
            </button>

          </div>
          <p className="text-xs text-muted-foreground mt-4">
            System setting will automatically match your operating system&apos;s active theme.
          </p>
        </div>
      </div>
    </div>
  )
}
