import { createTool } from '@mastra/core/tools'
import { z } from 'zod'
import { orders } from '../data/orders.ts'

//Tool is essentially given to an llm which runs the execute function in it to get some answers. 

export const orderLookupTool = createTool({
  id: 'order-lookup',                  //how the agent references this tool internally
  //the LLM reads this description to decide whether this tool is relevant to a user's message. 
  description: 'Look up the status and delivery estimate of a customer order by its order ID',
  inputSchema: z.object({
    orderId: z.string().describe('The order ID, e.g. ORD-1001'),      //Mastra validates that the input schema, matches this shape, if llm passes garbage it gets rejected before the code sees it. 
  }),
  outputSchema: z.object({       
    found: z.boolean(),
    status: z.string().optional(),        //the shape of what comes back 
    eta: z.string().optional(),
  }),
  execute: async ({ orderId }) => {     //first agrument is the validated input, 2nd(optional) is context that is not needed yet. 
    const order = orders.find((o) => o.id === orderId)
    if (!order) {
      return { found: false }     //execution function
    }
    return { found: true, status: order.status, eta: order.eta }
  },
})


