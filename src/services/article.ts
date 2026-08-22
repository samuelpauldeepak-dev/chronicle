import { prisma } from "@/lib/prisma"
import DOMPurify from "isomorphic-dompurify"
import { randomUUID } from "crypto"

export type ActorType = "USER" | "API_KEY" | "MCP_CLIENT" | "SYSTEM" | "CRON"

export type OperationContext = {
  actorType: ActorType;
  actorId?: string;
  source: string; // "WEB_UI", "REST_API", "MCP", "SYSTEM", "WEBHOOK_PROCESSOR"
  correlationId?: string;
  apiKeyId?: string;
  mcpTool?: string;
}

export function generateCorrelationId() {
  return randomUUID();
}

export async function recordActivity(ctx: OperationContext, action: string, status: "SUCCESS" | "FAILED", safeMetadata?: any, resourceType?: string, resourceId?: string) {
  const correlationId = ctx.correlationId || generateCorrelationId();
  try {
    await prisma.integrationActivity.create({
      data: {
        actorType: ctx.actorType,
        actorId: ctx.actorId,
        source: ctx.source,
        action,
        resourceType,
        resourceId,
        apiKeyId: ctx.apiKeyId,
        mcpTool: ctx.mcpTool,
        correlationId,
        status,
        safeMetadata: safeMetadata ? JSON.stringify(safeMetadata).slice(0, 2000) : null
      }
    });
  } catch (err) {
    console.error("Failed to record IntegrationActivity:", err);
  }
}

function slugify(text: string) {
  return text
    .toString()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '')
}

async function generateUniqueSlug(title: string, existingId?: string) {
  const baseSlug = slugify(title)
  let slug = baseSlug
  let count = 1
  
  while (true) {
    const existing = await prisma.article.findUnique({ where: { slug } })
    if (!existing || existing.id === existingId) {
      return slug
    }
    slug = `${baseSlug}-${count}`
    count++
  }
}

export type CreateArticleInput = {
  authorId: string;
  title: string;
  excerpt?: string | null;
  content?: string | null;
  status: string;
  coverImageUrl?: string | null;
  coverImagePublicId?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  canonicalUrl?: string | null;
  tags?: string | null;
}

export type UpdateArticleInput = {
  id: string;
  authorId: string;
  title?: string;
  excerpt?: string | null;
  content?: string | null;
  status?: string;
  coverImageUrl?: string | null;
  coverImagePublicId?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  canonicalUrl?: string | null;
  tags?: string | null;
  role: string; // To check if admin
}

// -----------------------------------------------------------------------------
// Article Services
// -----------------------------------------------------------------------------

export async function createArticleService(data: CreateArticleInput, ctx: OperationContext) {
  const slug = await generateUniqueSlug(data.title)
  const correlationId = ctx.correlationId || generateCorrelationId()

  const articleData = {
    authorId: data.authorId,
    title: data.title,
    slug,
    excerpt: data.excerpt,
    content: data.content ? DOMPurify.sanitize(data.content, { ADD_TAGS: ['iframe'], ADD_ATTR: ['allow', 'allowfullscreen', 'frameborder', 'scrolling', 'data-youtube-video', 'style'] }) : data.content,
    status: data.status,
    coverImageUrl: data.coverImageUrl || null,
    coverImagePublicId: data.coverImagePublicId || null,
    seoTitle: data.seoTitle,
    seoDescription: data.seoDescription,
    canonicalUrl: data.canonicalUrl,
    publishedAt: data.status === "PUBLISHED" ? new Date() : null,
  }

  // Create article and OutboxEvent in a transaction
  return await prisma.$transaction(async (tx) => {
    const article = await tx.article.create({
      data: articleData,
      include: { tags: true }
    })

    // Tag handling
    if (data.tags) {
      const tagNames = data.tags.split(',').map(t => t.trim()).filter(Boolean)
      for (const t of tagNames) {
        const tagSlug = slugify(t)
        const tag = await tx.tag.upsert({
          where: { name: t },
          update: {},
          create: { name: t, slug: tagSlug }
        })
        await tx.article.update({
          where: { id: article.id },
          data: { tags: { connect: { id: tag.id } } }
        })
      }
    }

    // Fire Domain Event
    const eventType = data.status === "PUBLISHED" ? "article.published" : "article.created"
    await tx.outboxEvent.create({
      data: {
        eventType,
        payload: JSON.stringify({ articleId: article.id, slug: article.slug, status: article.status }),
        correlationId
      }
    })

    // Record Integration Activity (Audit Log)
    await tx.integrationActivity.create({
      data: {
        actorType: ctx.actorType,
        actorId: ctx.actorId,
        source: ctx.source,
        action: eventType,
        resourceType: "Article",
        resourceId: article.id,
        apiKeyId: ctx.apiKeyId,
        mcpTool: ctx.mcpTool,
        correlationId,
        status: "SUCCESS",
        safeMetadata: JSON.stringify({ title: article.title, status: article.status })
      }
    })

    return article
  })
}

export async function updateArticleService(data: UpdateArticleInput, ctx: OperationContext) {
  const article = await prisma.article.findUnique({ where: { id: data.id } })
  if (!article) throw new Error("Article not found")
  if (article.authorId !== data.authorId && data.role !== "ADMIN") throw new Error("Forbidden")

  const correlationId = ctx.correlationId || generateCorrelationId()

  // For simplicity, we keep original slug unless we want to rebuild it
  const slug = article.slug

  const updateData: any = {}
  if (data.title !== undefined) updateData.title = data.title
  if (data.excerpt !== undefined) updateData.excerpt = data.excerpt
  if (data.content !== undefined) updateData.content = data.content ? DOMPurify.sanitize(data.content, { ADD_TAGS: ['iframe'], ADD_ATTR: ['allow', 'allowfullscreen', 'frameborder', 'scrolling', 'data-youtube-video', 'style'] }) : data.content
  if (data.status !== undefined) updateData.status = data.status
  if (data.coverImageUrl !== undefined) updateData.coverImageUrl = data.coverImageUrl
  if (data.coverImagePublicId !== undefined) updateData.coverImagePublicId = data.coverImagePublicId
  if (data.seoTitle !== undefined) updateData.seoTitle = data.seoTitle
  if (data.seoDescription !== undefined) updateData.seoDescription = data.seoDescription
  if (data.canonicalUrl !== undefined) updateData.canonicalUrl = data.canonicalUrl
  
  if (data.status === "PUBLISHED" && article.status !== "PUBLISHED") {
    updateData.publishedAt = new Date()
  } else if (data.status === "DRAFT" && article.status === "PUBLISHED") {
    updateData.publishedAt = null
  }

  return await prisma.$transaction(async (tx) => {
    const updatedArticle = await tx.article.update({
      where: { id: data.id },
      data: updateData,
    })

    let eventType = "article.updated"
    if (data.status === "PUBLISHED" && article.status !== "PUBLISHED") eventType = "article.published"
    else if (data.status === "DRAFT" && article.status === "PUBLISHED") eventType = "article.unpublished"
    else if (data.status === "ARCHIVED" && article.status !== "ARCHIVED") eventType = "article.archived"

    await tx.outboxEvent.create({
      data: {
        eventType,
        payload: JSON.stringify({ articleId: updatedArticle.id, slug: updatedArticle.slug, status: updatedArticle.status }),
        correlationId
      }
    })

    const changedFields = Object.keys(updateData)
    await tx.integrationActivity.create({
      data: {
        actorType: ctx.actorType,
        actorId: ctx.actorId,
        source: ctx.source,
        action: eventType,
        resourceType: "Article",
        resourceId: updatedArticle.id,
        apiKeyId: ctx.apiKeyId,
        mcpTool: ctx.mcpTool,
        correlationId,
        status: "SUCCESS",
        safeMetadata: JSON.stringify({ changedFields, previousStatus: article.status, newStatus: updatedArticle.status })
      }
    })

    return updatedArticle
  })
}

export async function deleteArticleService(id: string, authorId: string, role: string, ctx: OperationContext) {
  const article = await prisma.article.findUnique({ where: { id } })
  if (!article) throw new Error("Article not found")
  if (article.authorId !== authorId && role !== "ADMIN") throw new Error("Forbidden")

  const correlationId = ctx.correlationId || generateCorrelationId()

  return await prisma.$transaction(async (tx) => {
    await tx.article.delete({ where: { id } })

    await tx.outboxEvent.create({
      data: {
        eventType: "article.deleted",
        payload: JSON.stringify({ articleId: article.id, slug: article.slug }),
        correlationId
      }
    })

    await tx.integrationActivity.create({
      data: {
        actorType: ctx.actorType,
        actorId: ctx.actorId,
        source: ctx.source,
        action: "article.deleted",
        resourceType: "Article",
        resourceId: article.id,
        apiKeyId: ctx.apiKeyId,
        mcpTool: ctx.mcpTool,
        correlationId,
        status: "SUCCESS",
        safeMetadata: JSON.stringify({ title: article.title })
      }
    })

    return { success: true }
  })
}

export async function getArticleService(identifier: string, authorId?: string) {
  const article = await prisma.article.findFirst({
    where: {
      OR: [
        { id: identifier },
        { slug: identifier }
      ]
    },
    include: { tags: true }
  })
  
  if (!article) return null
  
  // If draft, enforce authorization
  if (article.status !== "PUBLISHED") {
     if (!authorId || article.authorId !== authorId) return null
  }
  
  return article
}

export async function listArticlesService(filters: { status?: string, tag?: string, authorId?: string, limit?: number, cursor?: string }) {
  const limit = filters.limit || 10
  const where: any = {}
  if (filters.status) where.status = filters.status
  if (filters.authorId) where.authorId = filters.authorId
  if (filters.tag) {
    where.tags = { some: { slug: filters.tag } }
  }

  const articles = await prisma.article.findMany({
    where,
    take: limit + 1,
    ...(filters.cursor ? { skip: 1, cursor: { id: filters.cursor } } : {}),
    orderBy: { createdAt: 'desc' },
    include: { tags: true }
  })

  let nextCursor: typeof filters.cursor | undefined = undefined
  if (articles.length > limit) {
    const nextItem = articles.pop()
    nextCursor = nextItem!.id
  }

  return { data: articles, nextCursor }
}

export async function searchArticlesService(query: string, filters: { tag?: string, limit?: number, cursor?: string }) {
  const limit = filters.limit || 10
  const where: any = {
    status: "PUBLISHED",
    OR: [
      { title: { contains: query } },
      { content: { contains: query } },
      { excerpt: { contains: query } }
    ]
  }
  
  if (filters.tag) {
    where.tags = { some: { slug: filters.tag } }
  }

  const articles = await prisma.article.findMany({
    where,
    take: limit + 1,
    ...(filters.cursor ? { skip: 1, cursor: { id: filters.cursor } } : {}),
    orderBy: { publishedAt: 'desc' },
    include: { tags: true }
  })

  let nextCursor: typeof filters.cursor | undefined = undefined
  if (articles.length > limit) {
    const nextItem = articles.pop()
    nextCursor = nextItem!.id
  }

  return { data: articles, nextCursor }
}

export async function listTagsService() {
  return await prisma.tag.findMany({ orderBy: { name: 'asc' } })
}
