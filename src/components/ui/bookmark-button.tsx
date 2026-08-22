"use client"

import { useState } from "react"
import { toggleBookmarkAction } from "@/actions/bookmark"
import { toast } from "sonner"
import { Bookmark as BookmarkIcon } from "lucide-react"

interface BookmarkButtonProps {
  articleId: string
  initialBookmarked: boolean
  pathToRevalidate?: string
}

export function BookmarkButton({ articleId, initialBookmarked, pathToRevalidate }: BookmarkButtonProps) {
  const [isBookmarked, setIsBookmarked] = useState(initialBookmarked)
  const [isLoading, setIsLoading] = useState(false)

  const handleToggle = async () => {
    setIsLoading(true)
    const previousState = isBookmarked
    
    // Optimistic UI update
    setIsBookmarked(!isBookmarked)
    
    const res = await toggleBookmarkAction(articleId, pathToRevalidate)
    
    if (res?.error) {
      // Revert on error
      setIsBookmarked(previousState)
      toast.error(res.error)
    } else if (res?.success) {
      toast.success(res.bookmarked ? "Story saved to bookmarks" : "Removed from bookmarks")
    }
    
    setIsLoading(false)
  }

  return (
    <button
      onClick={handleToggle}
      disabled={isLoading}
      className={`flex items-center gap-2 p-2 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
        isBookmarked 
          ? "text-brand hover:bg-muted" 
          : "text-muted-foreground hover:text-brand hover:bg-muted"
      }`}
      aria-label={isBookmarked ? "Remove bookmark" : "Bookmark story"}
      title={isBookmarked ? "Remove bookmark" : "Bookmark story"}
    >
      <BookmarkIcon className={`h-5 w-5 transition-transform ${isBookmarked ? "fill-brand" : ""}`} />
      <span className="sr-only">Bookmark</span>
    </button>
  )
}
