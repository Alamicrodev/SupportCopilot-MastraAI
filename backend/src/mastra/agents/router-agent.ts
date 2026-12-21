import {Agent} from '@mastra/core/agent'
import {embeddingModel} from '../embedder'
import { billingAgent } from './billing-agent'
import { generalAgent } from './general-agent'
import { Memory } from '@mastra/memory'
import { LibSQLVector } from '@mastra/libsql'
import { PgVector } from '@mastra/pg'
import z from 'zod'


//router agent (called supervisor agent)
//its job is to figure out what the user wants to do and then call the appropriate sub-agent accordingly.
//reads the sub-agent's description('not instruction') to choose the right tool to forward the message to. 



export const routerAgent = new Agent({
    id: 'router-agent', 
    name: "Router Agent", 
    //system prompt, defines the agent's identity and rules
    //most agent behavior comes from this text, we'll refine it a lot
    instructions: `
    You are a routing agent. Decide which specialist should handle the 
    customer's message and delegate to them. Relay their reply back to 
    the customer as-is.
    `, 
    model: process.env.AGENT_MODEL!,
    agents: {billingAgent, generalAgent},    //it has to choose between these agents. 
    memory: new Memory({
            vector: new PgVector({                              //this replaces the LibSQLVector because its local using sqlite, we move to postgress.
                        id: 'pg-vector-router',           //used by mastra when logging information, eg request came from this agent's connection etc.                                     
                        connectionString: process.env.DATABASE_URL!, 
                    }),
            // vector: new LibSQLVector({                   //a second connection to the same database file, this is about where we store vectors
            //        id: 'libsql-vector',                  //ids distinguish vector stores in the db 
            //        url: `file:${process.env.DB_PATH}`     //the model which converts text into vectors, completely different from LLM model. 
            //     }),        
            embedder: embeddingModel,    //the model which converts text into vectors, completely different from LLM model. 
            options: {
                workingMemory: {                                    //remember key details about the user.  //generic(default) template/schema: {name, preferences, general facts} but we will update it because its very soft, and remembers unecessary too much stuff.   
                    enabled: true,                                  //remember only these datails about this user.
                    schema: z.object({                              //the agent decides: when to update this, and how to extract and assign each field
                        customerName: z.string().optional(),        //stored in db with the resource(user) as the key, its basically userprofile, its the same regardless of the agent. 
                        preferredLanguage: z.string().optional(), 
                    }), 
                }, 
                lastMessages: 10,                                  //stored in db with resource + thread as the key, its shared between agents if they have the same db, resource and thread. 
                semanticRecall: {topK: 3, messageRange: 2},        //any agent pointing at the same vector store and the same embedder dimension, and receiving the same resource (or thread, for thread scope), searches the same pool.
            },
        }),
    // defaultOptions: {
    //     delegation: {                       
    //                 messageFilter: ({ messages, primitiveId, prompt }) => {   
    //                 const limited = messages.slice(-0);   

    //                 console.log(
    //                     `[messageFilter] -> ${primitiveId}: received ${messages.length}, forwarding ${limited.length}`
    //                 );
    //                 console.log(`[messageFilter] delegation prompt: ${prompt}`);

    //                 return limited;
    //                 },
    //             },
    // }
    
    
})



//how to call it in backend code? 
// const result = await routerAgent.generate('Where is my order ORD-1002?', {
//   memory: { thread: 'test-thread-1', resource: 'test-user-mohid' },
// })



//understand the difference between lastMessages, Working Memory and Semantic Recall (read the comments in the billingAgent)

// Ideal setup
// 1. Put storage on the Mastra instance so every agent persists. The docs describe this as enabling memory across all configured agents.
// 2. Supervisor Memory: lastMessages around 10-20, working memory with a small user-profile schema, and semantic recall if conversations get long.
// 3. Give each subagent its own Memory with a schema for its domain, such as billing’s preferred payment method or open disputes. Don’t let it inherit the supervisor’s schema.
// 4. Set recall explicitly on subagents with their own Memory. Per the docs it’s off by default, and I couldn’t confirm that options merge with the parent’s.
// 5. Use one embedder everywhere that shares a DB. Mixed embedders mean mixed dimensions, which the docs warn against.
// 6. Control what crosses the boundary. Use messageFilter with a slice, so you don’t forward a huge conversation. Use onDelegationStart with modifiedPrompt to inject the user’s profile, because I couldn’t confirm that the parent’s working memory reaches the subagent on its own.
// 7. Write clear subagent descriptions. The supervisor uses them to decide who to delegate to.