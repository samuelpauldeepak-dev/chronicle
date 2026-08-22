"use client"

import { useState, useEffect, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Loader2 } from "lucide-react"

function VerifyContent() {
  const [code, setCode] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isResending, setIsResending] = useState(false)
  const [countdown, setCountdown] = useState(0)
  const [expiryCountdown, setExpiryCountdown] = useState(0)
  
  const router = useRouter()
  const searchParams = useSearchParams()
  const email = searchParams.get("email")

  useEffect(() => {
    if (!email) {
      router.push("/login")
      return
    }

    // Auto-trigger OTP send on first load
    const hasSent = sessionStorage.getItem(`otp_sent_${email}`)
    if (!hasSent) {
      handleResend()
      sessionStorage.setItem(`otp_sent_${email}`, "true")
    } else {
      // If already sent, estimate remaining time (just start at 14:59)
      setExpiryCountdown(15 * 60)
    }
  }, [email])

  useEffect(() => {
    let timer: NodeJS.Timeout
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(c => c - 1), 1000)
    }
    return () => clearTimeout(timer)
  }, [countdown])

  useEffect(() => {
    let timer: NodeJS.Timeout
    if (expiryCountdown > 0) {
      timer = setTimeout(() => setExpiryCountdown(c => c - 1), 1000)
    }
    return () => clearTimeout(timer)
  }, [expiryCountdown])

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault()
    if (code.length !== 6) {
      toast.error("Please enter a 6-digit code")
      return
    }

    setIsLoading(true)
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code })
      })
      
      const data = await res.json()
      
      if (res.ok) {
        toast.success("Email verified! You can now log in.")
        // Clean up session storage flag
        sessionStorage.removeItem(`otp_sent_${email}`)
        router.push(`/login?verified=true&email=${encodeURIComponent(email || "")}`)
      } else {
        toast.error(data.error || "Invalid verification code")
      }
    } catch (error) {
      toast.error("Something went wrong. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleResend = async () => {
    if (countdown > 0) return

    setIsResending(true)
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      })
      
      if (res.ok) {
        toast.success("A new verification code has been sent to your email")
        setCountdown(60) // 60 second cooldown
        setExpiryCountdown(15 * 60) // 15 minute expiry
      } else {
        const data = await res.json()
        toast.error(data.error || "Failed to resend code")
      }
    } catch (error) {
      toast.error("Something went wrong while sending the code")
    } finally {
      setIsResending(false)
    }
  }

  return (
    <div className="flex min-h-[80vh] items-center justify-center p-4">
      <div className="w-full max-w-[400px] space-y-8">
        <div className="space-y-2 text-center">
          <h1 className="text-3xl font-serif font-medium tracking-tight">Check your email</h1>
          <p className="text-muted-foreground text-sm">
            We sent a 6-digit verification code to <span className="font-medium text-foreground">{email}</span>
          </p>
        </div>

        <form onSubmit={handleVerify} className="space-y-6">
          <div className="space-y-2 relative">
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/[^0-9]/g, ""))}
              className="flex h-14 w-full rounded-md border border-input bg-transparent px-3 py-2 text-center text-3xl tracking-[1em] ring-offset-background placeholder:text-muted-foreground/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="000000"
              required
            />
            {expiryCountdown > 0 && (
              <p className="text-xs text-center text-muted-foreground mt-3">
                Code expires in <span className="font-medium text-foreground">{formatTime(expiryCountdown)}</span>
              </p>
            )}
            {expiryCountdown === 0 && (
              <p className="text-xs text-center text-destructive mt-3 font-medium">
                Code expired. Please request a new one.
              </p>
            )}
          </div>

          <Button type="submit" className="w-full h-11 text-base font-medium" disabled={isLoading || code.length !== 6 || expiryCountdown === 0}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Verify Email
          </Button>
        </form>

        <div className="text-center text-sm text-muted-foreground">
          Didn't receive the code?{" "}
          <button 
            onClick={handleResend}
            disabled={countdown > 0 || isResending}
            className="font-medium text-foreground hover:underline disabled:opacity-50 disabled:hover:no-underline"
          >
            {isResending ? "Sending..." : countdown > 0 ? `Resend in ${countdown}s` : "Click to resend"}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function VerifyPage() {
  return (
    <Suspense fallback={<div className="flex min-h-[80vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>}>
      <VerifyContent />
    </Suspense>
  )
}
