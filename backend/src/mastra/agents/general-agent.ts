import {Agent} from '@mastra/core/agent'
import {Memory} from '@mastra/memory'
import {z} from 'zod'

// general agent to answer general questions about the store rather than the questions about orders.

export const generalAgent = new Agent({
    id: 'general-agent',
    name: 'General Agent', 
    description: 'Handles general store questions not related to orders, refunds, or billing - store hours, product questions, casual conversation.',
    instructions: `
       You handle general questions about the store that are not related to 
       orders, refunds, or billing - such as store hours, general product questions, 
       or casual conversation. Keep answers short and friendly. 
       If a question is actually about an order, refund, or billing, say you'll connect them with the right team.
       Only answer with information you actually have. If you don't have real
        information about something (like store hours, policies, or specific
        facts), say you'll need to check and get back to them — do not guess.
        Keep answers short and friendly.
        
    `, 
    model: process.env.AGENT_MODEL!,
    memory: new Memory({
        options: {
            workingMemory: {                                        //remember key details about the user.  //generic(default) template/schema: {name, preferences, general facts} but we will update it because its very soft, and remembers unecessary too much stuff.   
                    enabled: true,                                  //remember only these datails about this user.
                    schema: z.object({                              //the agent decides: when to update this, and how to extract and assign each field
                        customerName: z.string().optional(), 
                        openOrderIds: z.array(z.string()).optional(), 
                        preferredLanguage: z.string().optional(), 
                        pendingEscalations: z.array(z.object({orderId: z.string(), runId: z.string()})).optional(),    //tracks the escalation with its run id. 
                        }), 
                    }, 
            lastMessages: 10,             //remembers last 10 messages.
            
        },
    })
})