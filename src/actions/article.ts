"use server"

import { auth } from "@/lib/auth"
import { articleSchema } from "@/lib/validations/article"
import { z } from "zod"
import { revalidatePath } from "next/cache"
import { createArticleService, updateArticleService, deleteArticleService, OperationContext, recordActivity } from "@/services/article"

export async function createArticleAction(values: z.infer<typeof articleSchema>) {
  const session = await auth()
  if (!session?.user?.id) return { error: "Unauthorized" }

  const validatedFields = articleSchema.safeParse(values)
  if (!validatedFields.success) return { error: "Invalid fields" }

  const data = validatedFields.data

  const ctx: OperationContext = {
    actorType: "USER",
    actorId: session.user.id,
    source: "WEB_UI"
  }

  try {
    const article = await createArticleService({
      authorId: session.user.id,
      title: data.title,
      excerpt: data.excerpt,
      content: data.content,
      status: data.status,
      coverImageUrl: data.coverImageUrl,
      coverImagePublicId: data.coverImagePublicId,
      seoTitle: data.seoTitle,
      seoDescription: data.seoDescription,
      canonicalUrl: data.canonicalUrl,
      tags: data.tags
    }, ctx)

    revalidatePath("/dashboard")
    return { success: true, articleId: article.id }
  } catch (error) {
    console.error(error)
    await recordActivity(ctx, "article.created", "FAILED", { error: "Failed to create article" })
    return { error: "Failed to create article" }
  }
}

export async function updateArticleAction(id: string, values: z.infer<typeof articleSchema>) {
  const session = await auth()
  if (!session?.user?.id) return { error: "Unauthorized" }

  const validatedFields = articleSchema.safeParse(values)
  if (!validatedFields.success) return { error: "Invalid fields" }

  const data = validatedFields.data

  const ctx: OperationContext = {
    actorType: "USER",
    actorId: session.user.id,
    source: "WEB_UI"
  }

  try {
    const article = await updateArticleService({
      id,
      authorId: session.user.id,
      role: session.user.role,
      title: data.title,
      excerpt: data.excerpt,
      content: data.content,
      status: data.status,
      coverImageUrl: data.coverImageUrl,
      coverImagePublicId: data.coverImagePublicId,
      seoTitle: data.seoTitle,
      seoDescription: data.seoDescription,
      canonicalUrl: data.canonicalUrl,
      tags: data.tags
    }, ctx)
    
    revalidatePath("/dashboard")
    revalidatePath(`/articles/${article.slug}`)
    return { success: true }
  } catch (error: any) {
    console.error(error)
    await recordActivity(ctx, "article.updated", "FAILED", { error: error.message }, "Article", id)
    return { error: error.message || "Failed to update article" }
  }
}

export async function deleteArticleAction(id: string) {
  const session = await auth()
  if (!session?.user?.id) return { error: "Unauthorized" }

  const ctx: OperationContext = {
    actorType: "USER",
    actorId: session.user.id,
    source: "WEB_UI"
  }

  try {
    await deleteArticleService(id, session.user.id, session.user.role, ctx)
    revalidatePath("/dashboard")
    return { success: true }
  } catch (error: any) {
    console.error(error)
    await recordActivity(ctx, "article.deleted", "FAILED", { error: error.message }, "Article", id)
    return { error: error.message || "Failed to delete article" }
  }
}
