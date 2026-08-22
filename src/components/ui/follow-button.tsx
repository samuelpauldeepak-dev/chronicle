"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Loader2 } from "lucide-react"

interface FollowButtonProps {
  targetUsername: string
  initialIsFollowing: boolean
  followerCount: number
  isOwnProfile?: boolean
}

export function FollowButton({ targetUsername, initialIsFollowing, followerCount, isOwnProfile }: FollowButtonProps) {
  const [isFollowing, setIsFollowing] = useState(initialIsFollowing)
  const [count, setCount] = useState(followerCount)
  const [isLoading, setIsLoading] = useState(false)

  if (isOwnProfile) {
    return null; // Don't show follow button for your own profile
  }

  const handleToggle = async () => {
    setIsLoading(true)
    try {
      const res = await fetch(`/api/v1/users/${targetUsername}/follow`, {
        method: isFollowing ? 'DELETE' : 'POST'
      })
      
      if (res.ok) {
        setIsFollowing(!isFollowing)
        setCount(prev => isFollowing ? prev - 1 : prev + 1)
      } else {
        if (res.status === 401) {
          // Redirect to login or show toast
          window.location.href = `/login?callbackUrl=/${targetUsername}`
        }
      }
    } catch (error) {
      console.error("Failed to toggle follow status", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex flex-col items-center">
      <Button 
        onClick={handleToggle}
        disabled={isLoading}
        variant={isFollowing ? "outline" : "default"}
        className="rounded-full px-8 font-serif"
      >
        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {isFollowing ? "Following" : "Follow"}
      </Button>
      <p className="text-xs text-muted-foreground mt-2">
        {count} follower{count !== 1 ? 's' : ''}
      </p>
    </div>
  )
}
