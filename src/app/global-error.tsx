"use client"

import { useEffect } from "react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <html>
      <body>
        <div className="flex flex-col items-center justify-center min-h-screen px-4 py-16 text-center space-y-6 bg-background text-foreground font-sans">
          <div className="space-y-2">
            <h1 className="text-6xl md:text-8xl font-serif font-bold tracking-tight text-primary">
              500<span className="text-brand">.</span>
            </h1>
            <h2 className="text-2xl md:text-3xl font-medium tracking-tight mt-4">Something went wrong</h2>
            <p className="text-muted-foreground max-w-[500px] mx-auto mt-2">
              We encountered an unexpected error. Please try again later.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <Button onClick={() => reset()} className="rounded-sm h-12 px-8">
              Try Again
            </Button>
            <Button asChild variant="outline" className="rounded-sm h-12 px-8">
              <Link href="/">
                Return Home
              </Link>
            </Button>
          </div>
        </div>
      </body>
    </html>
  )
}
