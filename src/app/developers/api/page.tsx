import { Metadata } from "next"

export const metadata: Metadata = {
  title: "REST API Reference | Chronicle Developer Documentation",
  description: "Reference documentation for the Chronicle REST API",
}

export default function DevelopersApiPage() {
  return (
    <>
      <h1>REST API Reference</h1>
      <p className="lead">
        Interact with Chronicle's core resources using standard HTTP requests.
      </p>

      <h2>Base URL</h2>
      <p>All API endpoints are relative to your deployment's base URL.</p>
      <pre><code>https://yourdomain.com/api/v1</code></pre>

      <hr />

      <h2>Articles</h2>
      
      <h3>List Articles</h3>
      <p>Retrieve a paginated list of your articles.</p>
      <div className="bg-muted p-2 rounded-sm font-mono text-sm mb-4 border border-border">
        <span className="font-bold text-green-600">GET</span> /articles
      </div>
      <h4>Query Parameters</h4>
      <ul>
        <li><code>page</code> (optional): Page number, default 1</li>
        <li><code>limit</code> (optional): Items per page, default 10</li>
      </ul>
      <h4>Response</h4>
      <pre><code>{`{
  "data": [
    {
      "id": "...",
      "title": "...",
      "status": "PUBLISHED",
      // ...
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "nextCursor": "..."
  }
}`}</code></pre>

      <h3>Get Article</h3>
      <p>Retrieve a specific article by its ID.</p>
      <div className="bg-muted p-2 rounded-sm font-mono text-sm mb-4 border border-border">
        <span className="font-bold text-green-600">GET</span> /articles/:id
      </div>

      <h3>Create Article</h3>
      <p>Create a new draft article.</p>
      <div className="bg-muted p-2 rounded-sm font-mono text-sm mb-4 border border-border">
        <span className="font-bold text-blue-600">POST</span> /articles
      </div>
      <h4>Request Body</h4>
      <pre><code>{`{
  "title": "My New Article",
  "content": "<p>Content goes here...</p>",
  "status": "DRAFT"
}`}</code></pre>

      <h3>Update Article</h3>
      <p>Update an existing article. Partial updates are supported.</p>
      <div className="bg-muted p-2 rounded-sm font-mono text-sm mb-4 border border-border">
        <span className="font-bold text-orange-600">PATCH</span> /articles/:id
      </div>

      <h3>Delete Article</h3>
      <p>Permanently delete an article.</p>
      <div className="bg-muted p-2 rounded-sm font-mono text-sm mb-4 border border-border">
        <span className="font-bold text-red-600">DELETE</span> /articles/:id
      </div>
    </>
  )
}
