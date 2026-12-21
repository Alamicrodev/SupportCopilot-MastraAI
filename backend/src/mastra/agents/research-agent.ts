import {Agent} from '@mastra/core/agent'
import { webSearchMcpClient } from '../mcp/client'

export const researchAgent = new Agent({
    id: 'research-agent', 
    name: 'Research Agent', 
    description: 'Answers question that require current information from the web.',
    instructions: `
    You can search the web for current information. Use it when a question 
    needs up-to-date facts you wouldn't otherwise know.
    `,
    model: process.env.AGENT_MODEL!, 
    tools: await webSearchMcpClient.listTools(),
})