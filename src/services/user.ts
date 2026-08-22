import { prisma } from "@/lib/prisma"

export async function listUsersService(limit: number = 20) {
  return await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      username: true,
      bio: true,
      createdAt: true,
      _count: { select: { articles: true, followers: true, following: true } }
    },
    take: limit,
    orderBy: { createdAt: "desc" }
  })
}

export async function listBookmarksService(userId: string) {
  return await prisma.bookmark.findMany({
    where: { userId },
    include: {
      article: {
        select: {
          id: true,
          slug: true,
          title: true,
          excerpt: true,
          publishedAt: true,
          author: { select: { name: true, username: true } }
        }
      }
    },
    orderBy: { createdAt: "desc" }
  })
}

export async function listApiKeysService(userId: string) {
  return await prisma.apiKey.findMany({
    where: { userId },
    select: {
      id: true,
      name: true,
      scopes: true,
      lastUsedAt: true,
      createdAt: true
    },
    orderBy: { createdAt: "desc" }
  })
}
