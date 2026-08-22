import { Metadata } from "next"

export const metadata: Metadata = {
  title: "MCP Server Setup | Chronicle Developer Documentation",
  description: "Learn how to connect AI assistants to Chronicle using the Model Context Protocol",
}

export default function DevelopersMcpPage() {
  return (
    <>
      <h1>Model Context Protocol (MCP) Server</h1>
      <p className="lead">
        Chronicle includes a built-in MCP Server that allows AI assistants like Claude to read and write content directly in your workspace.
      </p>

      <h2>Stateless HTTP Architecture</h2>
      <p>
        Most desktop MCP clients (like Claude Desktop or Cursor) expect to spawn a local process that communicates over standard input/output (stdio).
      </p>
      <p>
        However, Chronicle is designed to be hosted on serverless infrastructure (like Vercel). Therefore, the Chronicle MCP server uses the <strong>Stateless Streamable HTTP Transport</strong>.
      </p>
      <p>
        To connect a local stdio client to Chronicle's remote HTTP server, you will need a small proxy script.
      </p>

      <h2>Connecting Claude Desktop</h2>
      
      <h3>1. Create the Proxy Script</h3>
      <p>Save the following script as <code>chronicle-mcp-proxy.js</code> somewhere on your machine.</p>
      <pre><code>{`#!/usr/bin/env node
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { SSEClientTransport } from "@modelcontextprotocol/sdk/client/sse.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

async function main() {
  const apiKey = process.env.CHRONICLE_API_KEY;
  if (!apiKey) throw new Error("CHRONICLE_API_KEY is required");

  // In stateless HTTP, the SSE client connects to a POST endpoint which returns the stream
  const url = new URL("https://yourdomain.com/api/mcp");
  const sseTransport = new SSEClientTransport(url, {
    headers: { Authorization: \`Bearer \${apiKey}\` }
  });

  const stdioTransport = new StdioServerTransport();

  // Bridge the local Stdio to the remote HTTP SSE connection
  // Note: Full proxy implementation details depend on your exact SDK version.
}

main().catch(console.error);`}</code></pre>
      
      <h3>2. Update Claude Configuration</h3>
      <p>Add the server to your <code>claude_desktop_config.json</code>:</p>
      <pre><code>{`{
  "mcpServers": {
    "chronicle": {
      "command": "node",
      "args": [
        "/absolute/path/to/chronicle-mcp-proxy.js"
      ],
      "env": {
        "CHRONICLE_API_KEY": "pub_your_generated_api_key"
      }
    }
  }
}`}</code></pre>

      <h2>Available Tools</h2>
      <p>Once connected, the AI will automatically discover and use the following tools:</p>
      <ul>
        <li><code>chronicle_list_articles</code></li>
        <li><code>chronicle_get_article</code></li>
        <li><code>chronicle_search_articles</code></li>
        <li><code>chronicle_create_article</code></li>
        <li><code>chronicle_update_article</code></li>
        <li><code>chronicle_publish_article</code></li>
        <li><code>chronicle_unpublish_article</code></li>
        <li><code>chronicle_delete_article</code></li>
        <li><code>chronicle_list_tags</code></li>
      </ul>
      
      <div className="bg-blue-500/10 border border-blue-500/20 p-4 rounded-sm text-sm text-blue-700 dark:text-blue-400">
        <strong>Note:</strong> Ensure your API key has both <code>mcp:access</code> and the appropriate <code>articles:read</code> or <code>articles:write</code> scopes enabled.
      </div>
    </>
  )
}
