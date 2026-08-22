"use client"

import { useEffect } from "react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function ErrorPage({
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
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-14rem)] px-4 py-16 text-center space-y-6">
      <div className="space-y-2">
        <h1 className="text-4xl md:text-5xl font-serif font-bold tracking-tight text-primary">
          Oops<span className="text-brand">.</span>
        </h1>
        <h2 className="text-xl md:text-2xl font-medium tracking-tight mt-4">Something went wrong</h2>
        <p className="text-muted-foreground max-w-[500px] mx-auto mt-2">
          We encountered an unexpected error while trying to load this page.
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
  )
}
