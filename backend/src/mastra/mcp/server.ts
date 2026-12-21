import {MCPServer} from '@mastra/mcp'
import {orderLookupTool} from '../tools/order-lookup-tool.ts'
import {policySearchTool} from '../tools/policy-search-tool.ts'
import {billingAgent} from '../agents/billing-agent.ts'

//exposing your own tools or agents to other outside llms.

export const supportMcpServer = new MCPServer({
    id: 'support-copilot-mcp',
    name: 'Support Copilot MCP Server', 
    version: '1.0.0', 
    tools: {orderLookupTool, policySearchTool},   //tools that are now exposed to an external MCP client. 
    agents: {billingAgent},     //Mastra automatically wraps each agent as a callable tool, also the agent must have a description otherwise this throws and error. 
})                                 


