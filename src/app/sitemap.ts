import { MetadataRoute } from 'next'
import { prisma } from '@/lib/prisma'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

  const articles = await prisma.article.findMany({
    where: { status: 'PUBLISHED', noIndex: false },
    select: { slug: true, updatedAt: true, publishedAt: true },
  })

  const articleEntries = articles.map((article) => ({
    url: `${baseUrl}/articles/${article.slug}`,
    lastModified: article.updatedAt || article.publishedAt || new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }))

  const topics = await prisma.tag.findMany({
    select: { slug: true },
  })

  const authors = await prisma.user.findMany({
    where: { role: 'USER' }, // Assuming authors have at least one published article, but for now just taking all public authors or you can filter by articles count
    select: { username: true },
  })

  const topicEntries = topics.map((topic) => ({
    url: `${baseUrl}/topics/${topic.slug}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.6,
  }))

  const authorEntries = authors.filter(a => a.username).map((author) => ({
    url: `${baseUrl}/${author.username}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.5,
  }))

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    ...articleEntries,
    ...topicEntries,
    ...authorEntries,
  ]
}
