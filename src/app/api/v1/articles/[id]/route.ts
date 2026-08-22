import { NextRequest, NextResponse } from "next/server"
import { validateApiRequest } from "@/lib/api-auth"
import { articleSchema } from "@/lib/validations/article"
import { getArticleService, updateArticleService, deleteArticleService, recordActivity, OperationContext } from "@/services/article"

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const auth = await validateApiRequest(req, "articles:read")
  if (auth.error) {
    return NextResponse.json({ error: { code: "UNAUTHORIZED", message: auth.error } }, { status: 401 })
  }

  const ctx: OperationContext = {
    actorType: auth.source === "API_KEY" ? "API_KEY" : "USER",
    actorId: auth.user!.id,
    apiKeyId: auth.apiKey?.id,
    source: auth.source === "API_KEY" ? "REST_API" : "WEB_UI"
  };

  try {
    const article = await getArticleService(id)

    if (!article) {
      return NextResponse.json({ error: { code: "NOT_FOUND", message: "Article not found" } }, { status: 404 })
    }

    if (article.authorId !== auth.user!.id && auth.user!.role !== "ADMIN") {
      return NextResponse.json({ error: { code: "FORBIDDEN", message: "Forbidden" } }, { status: 403 })
    }

    await recordActivity(ctx, "api.articles.get", "SUCCESS", null, "Article", article.id);
    return NextResponse.json({ data: article })
  } catch (error) {
    console.error(error)
    await recordActivity(ctx, "api.articles.get", "FAILED", { error: "Failed to fetch article" }, "Article", id);
    return NextResponse.json({ error: { code: "INTERNAL_ERROR", message: "Failed to fetch article" } }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const auth = await validateApiRequest(req, "articles:write")
  if (auth.error) {
    return NextResponse.json({ error: { code: "UNAUTHORIZED", message: auth.error } }, { status: 401 })
  }

  const ctx: OperationContext = {
    actorType: auth.source === "API_KEY" ? "API_KEY" : "USER",
    actorId: auth.user!.id,
    apiKeyId: auth.apiKey?.id,
    source: auth.source === "API_KEY" ? "REST_API" : "WEB_UI"
  };

  try {
    let body
    try { body = await req.json() } catch (e) { return NextResponse.json({ error: { code: "BAD_REQUEST", message: "Invalid JSON body" } }, { status: 400 }) }

    const validatedFields = articleSchema.partial().safeParse(body)
    if (!validatedFields.success) {
      return NextResponse.json({ error: { code: "VALIDATION_ERROR", message: "Invalid data", details: validatedFields.error.format() } }, { status: 400 })
    }

    const data = validatedFields.data
    
    const updated = await updateArticleService({
      id,
      authorId: auth.user!.id,
      role: auth.user!.role,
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

    return NextResponse.json({ data: updated })
  } catch (error: any) {
    console.error(error)
    await recordActivity(ctx, "article.updated", "FAILED", { error: error.message }, "Article", id);
    if (error.message === "Article not found") return NextResponse.json({ error: { code: "NOT_FOUND", message: "Article not found" } }, { status: 404 })
    if (error.message === "Forbidden") return NextResponse.json({ error: { code: "FORBIDDEN", message: "Forbidden" } }, { status: 403 })
    return NextResponse.json({ error: { code: "INTERNAL_ERROR", message: "Failed to update article" } }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const auth = await validateApiRequest(req, "articles:write")
  if (auth.error) {
    return NextResponse.json({ error: { code: "UNAUTHORIZED", message: auth.error } }, { status: 401 })
  }

  const ctx: OperationContext = {
    actorType: auth.source === "API_KEY" ? "API_KEY" : "USER",
    actorId: auth.user!.id,
    apiKeyId: auth.apiKey?.id,
    source: auth.source === "API_KEY" ? "REST_API" : "WEB_UI"
  };

  try {
    await deleteArticleService(id, auth.user!.id, auth.user!.role, ctx)
    return NextResponse.json({ data: { success: true } })
  } catch (error: any) {
    console.error(error)
    await recordActivity(ctx, "article.deleted", "FAILED", { error: error.message }, "Article", id);
    if (error.message === "Article not found") return NextResponse.json({ error: { code: "NOT_FOUND", message: "Article not found" } }, { status: 404 })
    if (error.message === "Forbidden") return NextResponse.json({ error: { code: "FORBIDDEN", message: "Forbidden" } }, { status: 403 })
    return NextResponse.json({ error: { code: "INTERNAL_ERROR", message: "Failed to delete article" } }, { status: 500 })
  }
}
