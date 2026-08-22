import { NextRequest, NextResponse } from "next/server"
import { Server } from "@modelcontextprotocol/sdk/server/index.js"
import { ListToolsRequestSchema, CallToolRequestSchema } from "@modelcontextprotocol/sdk/types.js"
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js"
import { validateApiRequest } from "@/lib/api-auth"
import { 
  listArticlesService, 
  getArticleService, 
  searchArticlesService, 
  createArticleService, 
  updateArticleService, 
  deleteArticleService, 
  listTagsService,
  OperationContext,
  recordActivity
} from "@/services/article"
import { User, ApiKey } from "@prisma/client"
import { listUsersService, listBookmarksService, listApiKeysService } from "@/services/user"
import { followUserService, unfollowUserService } from "@/services/follow"

type ApiKeyMeta = Pick<ApiKey, "id" | "name">;

function checkToolScope(toolName: string, scopes: string | null) {
  const scopeList = (scopes || "").split(',').map(s => s.trim());
  const readTools = ["chronicle_list_articles", "chronicle_get_article", "chronicle_search_articles", "chronicle_list_tags", "chronicle_list_users", "chronicle_list_bookmarks", "chronicle_list_api_keys"];
  const writeTools = ["chronicle_create_article", "chronicle_update_article", "chronicle_publish_article", "chronicle_unpublish_article", "chronicle_delete_article", "chronicle_follow_user", "chronicle_unfollow_user"];

  if (readTools.includes(toolName) && !scopeList.includes("articles:read")) {
    throw new Error(`Missing required scope: articles:read for tool ${toolName}`);
  }
  if (writeTools.includes(toolName) && !scopeList.includes("articles:write")) {
    throw new Error(`Missing required scope: articles:write for tool ${toolName}`);
  }
}

function createMcpServer(user: User, apiKey: ApiKeyMeta, scopes: string | null) {
  const server = new Server(
    { name: "chronicle-mcp", version: "1.0.0" },
    { capabilities: { tools: {} } }
  )

  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
      tools: [
        {
          name: "chronicle_list_articles",
          description: "List articles with optional filters",
          inputSchema: {
            type: "object",
            properties: {
              status: { type: "string", enum: ["DRAFT", "PUBLISHED", "ARCHIVED"] },
              tag: { type: "string" },
              limit: { type: "number" },
              cursor: { type: "string" }
            }
          }
        },
        {
          name: "chronicle_get_article",
          description: "Retrieve a specific article by ID or slug",
          inputSchema: {
            type: "object",
            properties: {
              identifier: { type: "string", description: "Article ID or slug" }
            },
            required: ["identifier"]
          }
        },
        {
          name: "chronicle_search_articles",
          description: "Search published articles",
          inputSchema: {
            type: "object",
            properties: {
              query: { type: "string" },
              tag: { type: "string" },
              limit: { type: "number" },
              cursor: { type: "string" }
            },
            required: ["query"]
          }
        },
        {
          name: "chronicle_create_article",
          description: "Create a new draft article",
          inputSchema: {
            type: "object",
            properties: {
              title: { type: "string" },
              excerpt: { type: "string" },
              content: { type: "string" },
              status: { type: "string", enum: ["DRAFT", "PUBLISHED"] },
              tags: { type: "string", description: "Comma separated tags" }
            },
            required: ["title"]
          }
        },
        {
          name: "chronicle_update_article",
          description: "Update an existing article",
          inputSchema: {
            type: "object",
            properties: {
              id: { type: "string" },
              title: { type: "string" },
              excerpt: { type: "string" },
              content: { type: "string" },
              tags: { type: "string", description: "Comma separated tags" }
            },
            required: ["id"]
          }
        },
        {
          name: "chronicle_publish_article",
          description: "Publish an existing draft article",
          inputSchema: {
            type: "object",
            properties: {
              id: { type: "string" }
            },
            required: ["id"]
          }
        },
        {
          name: "chronicle_unpublish_article",
          description: "Unpublish an existing article back to draft",
          inputSchema: {
            type: "object",
            properties: {
              id: { type: "string" }
            },
            required: ["id"]
          }
        },
        {
          name: "chronicle_delete_article",
          description: "Delete an article",
          inputSchema: {
            type: "object",
            properties: {
              id: { type: "string" }
            },
            required: ["id"]
          }
        },
        {
          name: "chronicle_list_tags",
          description: "List all tags in Chronicle",
          inputSchema: {
            type: "object",
            properties: {}
          }
        },
        {
          name: "chronicle_list_users",
          description: "List users and their basic statistics",
          inputSchema: {
            type: "object",
            properties: {
              limit: { type: "number" }
            }
          }
        },
        {
          name: "chronicle_follow_user",
          description: "Follow a target user",
          inputSchema: {
            type: "object",
            properties: {
              targetUsername: { type: "string" }
            },
            required: ["targetUsername"]
          }
        },
        {
          name: "chronicle_unfollow_user",
          description: "Unfollow a target user",
          inputSchema: {
            type: "object",
            properties: {
              targetUsername: { type: "string" }
            },
            required: ["targetUsername"]
          }
        },
        {
          name: "chronicle_list_bookmarks",
          description: "List the authenticated user's bookmarks",
          inputSchema: {
            type: "object",
            properties: {}
          }
        },
        {
          name: "chronicle_list_api_keys",
          description: "List the authenticated user's API keys",
          inputSchema: {
            type: "object",
            properties: {}
          }
        }
      ]
    }
  })

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params
    
    const ctx: OperationContext = {
      actorType: "MCP_CLIENT",
      actorId: user.id,
      apiKeyId: apiKey.id,
      source: "MCP",
      mcpTool: name
    }

    try {
      checkToolScope(name, scopes);

      if (name === "chronicle_list_articles") {
        const filters = (args || {}) as any
        filters.authorId = user.id
        const res = await listArticlesService(filters)
        await recordActivity(ctx, "mcp.list_articles", "SUCCESS", { filters })
        return { content: [{ type: "text", text: JSON.stringify(res) }] }
      }

      if (name === "chronicle_get_article") {
        const { identifier } = args as any
        if (!identifier) throw new Error("Missing identifier")
        const res = await getArticleService(identifier, user.id)
        if (!res) throw new Error("Article not found or forbidden")
        await recordActivity(ctx, "mcp.get_article", "SUCCESS", { identifier }, "Article", res.id)
        return { content: [{ type: "text", text: JSON.stringify(res) }] }
      }
      
      if (name === "chronicle_search_articles") {
        const filters = (args || {}) as any
        const res = await searchArticlesService(filters.query, filters)
        await recordActivity(ctx, "mcp.search_articles", "SUCCESS", { query: filters.query })
        return { content: [{ type: "text", text: JSON.stringify(res) }] }
      }

      if (name === "chronicle_create_article") {
        const data = args as any
        const res = await createArticleService({
          authorId: user.id,
          title: data.title,
          excerpt: data.excerpt,
          content: data.content,
          status: data.status || "DRAFT",
          tags: data.tags
        }, ctx)
        return { content: [{ type: "text", text: JSON.stringify(res) }] }
      }

      if (name === "chronicle_update_article") {
        const data = args as any
        const res = await updateArticleService({
          id: data.id,
          authorId: user.id,
          role: user.role,
          title: data.title,
          excerpt: data.excerpt,
          content: data.content,
          tags: data.tags
        }, ctx)
        return { content: [{ type: "text", text: JSON.stringify(res) }] }
      }
      
      if (name === "chronicle_publish_article") {
        const data = args as any
        const res = await updateArticleService({
          id: data.id,
          authorId: user.id,
          role: user.role,
          status: "PUBLISHED"
        }, ctx)
        return { content: [{ type: "text", text: JSON.stringify(res) }] }
      }
      
      if (name === "chronicle_unpublish_article") {
        const data = args as any
        const res = await updateArticleService({
          id: data.id,
          authorId: user.id,
          role: user.role,
          status: "DRAFT"
        }, ctx)
        return { content: [{ type: "text", text: JSON.stringify(res) }] }
      }

      if (name === "chronicle_delete_article") {
        const data = args as any
        const res = await deleteArticleService(data.id, user.id, user.role, ctx)
        return { content: [{ type: "text", text: JSON.stringify(res) }] }
      }
      
      if (name === "chronicle_list_tags") {
        const res = await listTagsService()
        await recordActivity(ctx, "mcp.list_tags", "SUCCESS")
        return { content: [{ type: "text", text: JSON.stringify(res) }] }
      }

      if (name === "chronicle_list_users") {
        const { limit } = (args || {}) as any
        const res = await listUsersService(limit)
        await recordActivity(ctx, "mcp.list_users", "SUCCESS")
        return { content: [{ type: "text", text: JSON.stringify(res) }] }
      }

      if (name === "chronicle_follow_user") {
        if (!user.username) throw new Error("Authenticated user missing username");
        const { targetUsername } = args as any
        const res = await followUserService(user.username, targetUsername, ctx)
        return { content: [{ type: "text", text: JSON.stringify(res) }] }
      }

      if (name === "chronicle_unfollow_user") {
        if (!user.username) throw new Error("Authenticated user missing username");
        const { targetUsername } = args as any
        const res = await unfollowUserService(user.username, targetUsername, ctx)
        return { content: [{ type: "text", text: JSON.stringify(res) }] }
      }

      if (name === "chronicle_list_bookmarks") {
        const res = await listBookmarksService(user.id)
        await recordActivity(ctx, "mcp.list_bookmarks", "SUCCESS")
        return { content: [{ type: "text", text: JSON.stringify(res) }] }
      }

      if (name === "chronicle_list_api_keys") {
        const res = await listApiKeysService(user.id)
        await recordActivity(ctx, "mcp.list_api_keys", "SUCCESS")
        return { content: [{ type: "text", text: JSON.stringify(res) }] }
      }

      throw new Error(`Tool not found: ${name}`)
    } catch (error: any) {
      await recordActivity(ctx, `mcp.tool_error`, "FAILED", { error: error.message, args })
      return { content: [{ type: "text", text: `Error: ${error.message}` }], isError: true }
    }
  })

  return server
}

async function handleMcpRequest(req: NextRequest) {
  // Wait for auth to resolve
  const auth = await validateApiRequest(req, "mcp:access")
  
  // Create transport statelessly
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined
  });
  
  if (auth.error) {
    // Return early HTTP error if we can't authenticate.
    // If the transport wasn't connected, we just return a normal response.
    return NextResponse.json({ error: { code: "UNAUTHORIZED", message: auth.error } }, { status: 401 })
  }

  // Create and connect server
  // Wait to get the raw scopes from auth user or apiKey to enforce in tools
  // Note: the scopes are on apiKey but we didn't fetch it explicitly in auth.
  // We'll get the scopes from the DB to be sure.
  
  // But for now let's pass a mock or query DB for scopes:
  let scopes: string | null = null;
  if (auth.apiKey) {
    const { prisma } = await import("@/lib/prisma");
    const keyInfo = await prisma.apiKey.findUnique({ where: { id: auth.apiKey.id } });
    scopes = keyInfo?.scopes || null;
  } else {
    // Web UI user has full scopes essentially
    scopes = "mcp:access,articles:read,articles:write";
  }

  const server = createMcpServer(auth.user!, auth.apiKey || { id: 'web-session', name: 'Web Session' }, scopes)
  
  await server.connect(transport)
  
  // The client must send "Accept: application/json, text/event-stream"
  // The transport handles the actual POST payload processing and stream creation
  // `handleRequest` expects standard Web API Request, which NextRequest extends.
  const response = await transport.handleRequest(req as unknown as Request)
  
  return response
}

export const GET = handleMcpRequest;
export const POST = handleMcpRequest;
