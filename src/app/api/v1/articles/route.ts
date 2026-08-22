import { NextRequest, NextResponse } from "next/server"
import { validateApiRequest } from "@/lib/api-auth"
import { articleSchema } from "@/lib/validations/article"
import { listArticlesService, createArticleService, recordActivity, OperationContext } from "@/services/article"

export async function GET(req: NextRequest) {
  const auth = await validateApiRequest(req, "articles:read")
  if (auth.error) {
    return NextResponse.json({ error: { code: "UNAUTHORIZED", message: auth.error } }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const page = parseInt(searchParams.get("page") || "1", 10)
  const limit = parseInt(searchParams.get("limit") || "10", 10)
  const skip = (page - 1) * limit

  try {
    const result = await listArticlesService({
      authorId: auth.user!.id,
      limit,
      cursor: searchParams.get("cursor") || undefined
    })

    const ctx: OperationContext = {
      actorType: auth.source === "API_KEY" ? "API_KEY" : "USER",
      actorId: auth.user!.id,
      apiKeyId: auth.apiKey?.id,
      source: auth.source === "API_KEY" ? "REST_API" : "WEB_UI"
    };
    await recordActivity(ctx, "api.articles.list", "SUCCESS", { page, limit });

    return NextResponse.json({
      data: result.data,
      meta: {
        page,
        limit,
        nextCursor: result.nextCursor
      }
    })
  } catch (error) {
    console.error(error)
    const ctx: OperationContext = {
      actorType: auth.source === "API_KEY" ? "API_KEY" : "USER",
      actorId: auth.user!.id,
      apiKeyId: auth.apiKey?.id,
      source: auth.source === "API_KEY" ? "REST_API" : "WEB_UI"
    };
    await recordActivity(ctx, "api.articles.list", "FAILED", { error: "Failed to fetch articles" });
    return NextResponse.json({ error: { code: "INTERNAL_ERROR", message: "Failed to fetch articles" } }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const auth = await validateApiRequest(req, "articles:write")
  if (auth.error) {
    return NextResponse.json({ error: { code: "UNAUTHORIZED", message: auth.error } }, { status: 401 })
  }

  let body
  try {
    body = await req.json()
  } catch (e) {
    return NextResponse.json({ error: { code: "BAD_REQUEST", message: "Invalid JSON body" } }, { status: 400 })
  }

  const validatedFields = articleSchema.safeParse(body)
  if (!validatedFields.success) {
    return NextResponse.json({ 
      error: { code: "VALIDATION_ERROR", message: "Invalid data", details: validatedFields.error.format() } 
    }, { status: 400 })
  }

  const data = validatedFields.data
  const ctx: OperationContext = {
    actorType: auth.source === "API_KEY" ? "API_KEY" : "USER",
    actorId: auth.user!.id,
    apiKeyId: auth.apiKey?.id,
    source: auth.source === "API_KEY" ? "REST_API" : "WEB_UI"
  };

  try {
    const article = await createArticleService({
      authorId: auth.user!.id,
      title: data.title,
      excerpt: data.excerpt,
      content: data.content,
      status: data.status,
      coverImageUrl: data.coverImageUrl,
      seoTitle: data.seoTitle,
      seoDescription: data.seoDescription,
      canonicalUrl: data.canonicalUrl,
      tags: data.tags,
    }, ctx)

    return NextResponse.json({ data: article }, { status: 201 })
  } catch (error) {
    console.error(error)
    await recordActivity(ctx, "article.created", "FAILED", { error: "Failed to create article" });
    return NextResponse.json({ error: { code: "INTERNAL_ERROR", message: "Failed to create article" } }, { status: 500 })
  }
}
