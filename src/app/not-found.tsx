"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-14rem)] px-4 py-16 text-center space-y-6">
      <div className="space-y-2">
        <h1 className="text-6xl md:text-8xl font-serif font-bold tracking-tight text-primary">
          404<span className="text-brand">.</span>
        </h1>
        <h2 className="text-2xl md:text-3xl font-medium tracking-tight mt-4">Page Not Found</h2>
        <p className="text-muted-foreground max-w-[500px] mx-auto mt-2">
          The page you are looking for doesn&apos;t exist or has been moved.
        </p>
      </div>
      
      <div className="flex flex-col sm:flex-row gap-4 pt-4">
        <Button asChild className="rounded-sm h-12 px-8">
          <Link href="/">
            Return to Homepage
          </Link>
        </Button>
        <Button asChild variant="outline" className="rounded-sm h-12 px-8">
          <Link href="/search">
            Search Articles
          </Link>
        </Button>
      </div>
    </div>
  )
}
