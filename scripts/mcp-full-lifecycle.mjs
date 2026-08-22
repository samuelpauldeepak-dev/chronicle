import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { SSEClientTransport } from "@modelcontextprotocol/sdk/client/sse.js";
import 'dotenv/config';

async function main() {
  const url = process.env.TEST_MCP_URL || 'http://localhost:3000/api/mcp';
  const apiKey = process.env.TEST_API_KEY;

  if (!apiKey) {
    console.error("Please set TEST_API_KEY in your .env or export it");
    process.exit(1);
  }

  console.log(`Connecting to Chronicle MCP at ${url}...`);

  const transport = new SSEClientTransport(new URL(url), {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      Accept: "application/json, text/event-stream"
    }
  });

  const client = new Client({ name: "test-client", version: "1.0.0" });

  try {
    await client.connect(transport);
    console.log("✅ Successfully connected to MCP server via Stateless SSE Transport");

    console.log("Fetching tools...");
    const toolsResult = await client.listTools();
    console.log(`✅ Server exposes ${toolsResult.tools.length} tools`);
    toolsResult.tools.forEach(t => console.log(`   - ${t.name}`));

    console.log("Testing tool invocation (chronicle_list_articles)...");
    const result = await client.callTool({
      name: "chronicle_list_articles",
      arguments: { limit: 1 }
    });

    console.log("✅ Tool executed successfully:");
    console.log(result.content[0].text.substring(0, 200) + "...");

    console.log("Disconnecting...");
    await transport.close();
    console.log("✅ Disconnected");

  } catch (err) {
    console.error("❌ Test failed:", err);
    process.exit(1);
  }
}

main();
