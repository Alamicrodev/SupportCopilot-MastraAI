// src/test-mcp.ts
import { MCPClient } from '@mastra/mcp'



const client = new MCPClient({
  servers: {
    local: {
      url: new URL('http://localhost:4111/api/mcp/support-copilot-mcp/mcp'),  //the URL takes the mcp server’s id (support-copilot-mcp), not the variable name or the mcpServers key
    },
  },
})





const tools = await client.listTools()
console.log(Object.keys(tools))