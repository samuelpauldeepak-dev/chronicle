"use server"

import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { revalidatePath } from "next/cache"

export async function toggleBookmarkAction(articleId: string, pathToRevalidate?: string) {
  const session = await auth()
  if (!session?.user?.id) {
    return { error: "Must be logged in to bookmark stories" }
  }

  try {
    const existing = await prisma.bookmark.findUnique({
      where: {
        userId_articleId: {
          userId: session.user.id,
          articleId
        }
      }
    })

    if (existing) {
      await prisma.bookmark.delete({
        where: { id: existing.id }
      })
      if (pathToRevalidate) revalidatePath(pathToRevalidate)
      return { success: true, bookmarked: false }
    } else {
      await prisma.bookmark.create({
        data: {
          userId: session.user.id,
          articleId
        }
      })
      if (pathToRevalidate) revalidatePath(pathToRevalidate)
      return { success: true, bookmarked: true }
    }
  } catch (error) {
    console.error("Bookmark toggle error:", error)
    return { error: "Failed to update bookmark" }
  }
}
