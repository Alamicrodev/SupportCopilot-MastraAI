import { webSearchMcpClient } from './mastra/mcp/client.ts'

const tools = await webSearchMcpClient.listTools()

console.log(Object.keys(tools))




