import * as React from "react"
import { cn } from "@/lib/utils"

interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string | null
  alt?: string | null
  fallback?: string | null
  size?: "sm" | "md" | "lg" | "xl"
}

export function Avatar({ className, src, alt, fallback, size = "md", ...props }: AvatarProps) {
  const sizeClasses = {
    sm: "h-6 w-6 text-[10px]",
    md: "h-8 w-8 text-xs",
    lg: "h-12 w-12 text-base",
    xl: "h-24 w-24 text-2xl",
  }

  const initials = fallback || alt?.charAt(0) || "U"

  return (
    <div 
      className={cn("relative flex shrink-0 overflow-hidden rounded-full bg-muted items-center justify-center font-serif", sizeClasses[size], className)}
      {...props}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img 
          src={src} 
          alt={alt || "Avatar"} 
          className="aspect-square h-full w-full object-cover"
        />
      ) : (
        <span className="text-muted-foreground uppercase">{initials}</span>
      )}
    </div>
  )
}
