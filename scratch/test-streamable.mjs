import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js"
import { Server } from "@modelcontextprotocol/sdk/server/index.js"
import { ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js"

// mock a Next.js Request
const req = new Request('http://localhost/api/mcp', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json, text/event-stream'
  },
  body: JSON.stringify({
    jsonrpc: '2.0',
    id: 1,
    method: 'tools/list'
  })
})

async function test() {
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined
  });
  
  const server = new Server({ name: "test", version: "1" }, { capabilities: { tools: {} } })
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return { tools: [{ name: "test_tool", description: "test" }] }
  })
  
  await server.connect(transport)
  
  const res = await transport.handleRequest(req)
  console.log("Status:", res.status)
  console.log("Headers:", Object.fromEntries(res.headers.entries()))
  
  if (res.body) {
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    while (true) {
      const { done, value } = await reader.read();
      if (value) {
        console.log("Chunk:", decoder.decode(value));
      }
      if (done) break;
    }
  }
}

test().catch(console.error)
