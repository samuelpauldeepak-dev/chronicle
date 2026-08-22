import { Client } from "@modelcontextprotocol/sdk/client/index.js"
import { SSEClientTransport } from "@modelcontextprotocol/sdk/client/sse.js"

const MCP_SERVER_URL = process.env.MCP_SERVER_URL || 'http://localhost:3000/api/mcp'
const API_KEY = process.env.API_KEY || 'pub_test_key'

async function run() {
  console.log(`🔌 Connecting to MCP Server at ${MCP_SERVER_URL}...`)
  
  // Note: the SSEClientTransport might not easily accept custom headers in the official SDK without tweaking the EventSource.
  // Actually, standard SSEClientTransport in the SDK is meant for browser EventSource which doesn't support headers.
  // We'll see if it works, or we can use node-fetch to simulate a raw SSE client.
  // For the sake of the reference script, we'll configure standard EventSource (if supported) or rely on URL params if needed.
  // We'll just pass headers to EventSource if using eventsource package, which is polyfilled in Node.
  
  const transport = new SSEClientTransport(
    new URL(MCP_SERVER_URL),
    {
      eventSourceInit: {
        headers: {
          'Authorization': `Bearer ${API_KEY}`
        }
      } as any,
      requestInit: {
        headers: {
          'Authorization': `Bearer ${API_KEY}`
        }
      }
    }
  )

  const client = new Client(
    { name: "chronicle-test-client", version: "1.0.0" },
    { capabilities: {} }
  )

  try {
    await client.connect(transport)
    console.log('✅ Connected successfully!')

    // List tools
    console.log('\n🔍 Discovering tools...')
    const tools = await client.listTools()
    console.log(`Found ${tools.tools.length} tools:`)
    tools.tools.forEach(t => console.log(`- ${t.name}: ${t.description}`))

    if (tools.tools.length > 0) {
      console.log('\n🛠️ Testing chronicle_list_articles...')
      const result = await client.callTool({
        name: "chronicle_list_articles",
        arguments: { limit: 2 }
      })
      console.log('Result:', JSON.parse(result.content[0].text))
    }

  } catch (err) {
    console.error('❌ Error:', err.message)
  } finally {
    // If we want to exit
    // process.exit(0)
  }
}

run()
