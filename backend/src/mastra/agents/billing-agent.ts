import { Agent } from '@mastra/core/agent'
import { Memory } from '@mastra/memory'
import {embeddingModel} from '../embedder'
import { LibSQLVector } from '@mastra/libsql'
import { PgVector } from '@mastra/pg'
import { ModelRouterEmbeddingModel } from '@mastra/core/llm'
import {z} from 'zod'


import {orderLookupTool} from '../tools/order-lookup-tool.ts'
import { policySearchTool } from '../tools/policy-search-tool.ts'
import { escalateRefundTool } from '../tools/escalate-refund-tool.ts'
import { checkEscalationStatusTool } from '../tools/check-escalation-status-tool.ts'


//defining an agent (specialized in orders, refunds, returns, demaged items, and shipping related policy questions)



export const billingAgent = new Agent({
    id: 'billing-agent',             //the unique key Mastra uses to find this agent
    name: 'Billing Agent',           //just a display label 

    description: "Handles queries related to orders, refunds, returns, damaged items, and shipping policy questions.",
    //system prompt, defines the agent's identity and rules
    //most agent behavior comes from this text, we'll refine it a lot
    instructions: `
       You handle orders, refunds, returns, damaged items, and shipping policy questions. 
       Always use policy-search before stating any policy. 
       Use escalate-refund for requests outside normal policy. 
       Use check-escalation-status for follow-up questions on prior escalations. 
       Keep answers short and clear. 
    `, 
    model: process.env.AGENT_MODEL!,   //string in "provider/model" format (Mastra's model router)  
                                       //reads matching env var, no provider import is needed. 
                                       //switching from Gemini to OpenAI later means changing this one string.
    tools: {orderLookupTool, policySearchTool, escalateRefundTool, checkEscalationStatusTool },         //a model has many tools it can access, { orderLookupTool: orderLookupTool }, you may aswell rename a tool like:   { lookupCustomerOrder: searchDatabaseTool }, this is important because the model decides which tool to call largely based on its name and to prevent naming collisions.
    memory: new Memory({
        vector: new PgVector({ 
            id: 'pg-vector-billing',            //used by mastra when logging information, eg request came from this agent's connection etc.                            //this replaces the LibSQLVector because its local using sqlite, we move to postgress.
            connectionString: process.env.DATABASE_URL!, 
        }),
        // vector: new LibSQLVector({           //a second connection to the same database file, this is about where we store vectors
        //        id: 'libsql-vector',          //ids distinguish vector stores in the db 
        //        url: `file:${process.env.DB_PATH}`     //the model which converts text into vectors, completely different from LLM model. 
        //     }),        
        embedder: embeddingModel,    //the model which converts text into vectors, completely different from LLM model. 
        options: {
            workingMemory: {                                    //remember key details about the user.  //generic(default) template/schema: {name, preferences, general facts} but we will update it because its very soft, and remembers unecessary too much stuff.   
                enabled: true,                                  //remember only these datails about this user.
                schema: z.object({                              //the agent decides: when to update this, and how to extract and assign each field
                    openOrderIds: z.array(z.string()).optional(), 
                    pendingEscalations: z.array(z.object({orderId: z.string(), runId: z.string()})).optional(),    //tracks the excalation with its run id. 
                }), 
            }, 
            semanticRecall: {topK: 3, messageRange: 2},        //any agent pointing at the same vector store and the same embedder dimension, and receiving the same resource, searches the same pool.
        },
    }),
})