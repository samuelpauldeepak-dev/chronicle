import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Chronicle Developer Documentation",
  description: "Learn how to integrate with the Chronicle platform",
}

export default function DevelopersIndexPage() {
  return (
    <>
      <h1>Chronicle Developer Platform</h1>
      <p className="lead">
        Welcome to the Chronicle Developer Platform. Our suite of APIs and integrations allows you to connect your applications, AI agents, and workflows to your Chronicle publishing environment.
      </p>

      <h2>Integration Capabilities</h2>
      <p>We offer three primary ways to interact with Chronicle programmatically:</p>
      
      <div className="grid md:grid-cols-2 gap-4 not-prose my-8">
        <a href="/developers/api" className="border border-border p-4 rounded-sm hover:border-foreground/50 transition-colors block">
          <h3 className="font-bold mb-1">REST API</h3>
          <p className="text-sm text-muted-foreground">Standard HTTP endpoints for full CRUD access to articles and tags. Best for custom frontends and mobile apps.</p>
        </a>
        <a href="/developers/webhooks" className="border border-border p-4 rounded-sm hover:border-foreground/50 transition-colors block">
          <h3 className="font-bold mb-1">Webhooks</h3>
          <p className="text-sm text-muted-foreground">Real-time HTTP push notifications when content changes. Best for triggering CI/CD, search indexing, or analytics.</p>
        </a>
        <a href="/developers/mcp" className="border border-border p-4 rounded-sm hover:border-foreground/50 transition-colors block md:col-span-2">
          <h3 className="font-bold mb-1">Model Context Protocol (MCP)</h3>
          <p className="text-sm text-muted-foreground">An open standard that connects AI assistants directly to your Chronicle data. Allow tools like Claude to draft, edit, and publish articles on your behalf.</p>
        </a>
      </div>

      <h2>Authentication</h2>
      <p>
        All integrations (except receiving Webhooks) require an API key. 
        You can generate and manage your API keys in the <a href="/dashboard/integrations">Integrations Dashboard</a>.
      </p>
      <p>
        Chronicle uses standard Bearer token authentication. Include your API key in the <code>Authorization</code> header of your requests:
      </p>
      <pre><code>Authorization: Bearer pub_your_api_key_here</code></pre>

      <h2>Scopes and Permissions</h2>
      <p>API keys are granted specific scopes to limit access:</p>
      <ul>
        <li><code>articles:read</code> - Allows reading articles and tags.</li>
        <li><code>articles:write</code> - Allows creating, updating, publishing, and deleting articles.</li>
        <li><code>mcp:access</code> - Required for connecting an MCP client.</li>
      </ul>

      <h2>Rate Limits</h2>
      <p>
        Currently, there are no hard rate limits for the Developer Platform. However, excessive usage may result in temporary blocking to maintain platform stability. We ask that you implement exponential backoff for failed requests.
      </p>
    </>
  )
}
