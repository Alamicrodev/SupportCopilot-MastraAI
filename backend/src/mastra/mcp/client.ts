import { MCPClient } from '@mastra/mcp'

//MCP: Model Context Protocol (basically apis for ai agents)

//client: fetches from an exposed MCP server.

// export const weatherMcpClient = new MCPClient({
//     servers: {
//         weather: {
//             url: new URL('https://weather.example.com/mcp'), //replace with real public MCP server URL
//         },
//     },
// })


export const webSearchMcpClient = new MCPClient({
    servers: {
        parallelSearch: {
            url: new URL('https://search.parallel.ai/mcp'), 
        },
    },
})







