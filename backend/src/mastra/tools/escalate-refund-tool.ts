import {createTool} from '@mastra/core/tools'
import {z} from 'zod'




export const escalateRefundTool = createTool({
    id: 'excalate-refund', 
    description: 'Start a refund excalation review for a customer request that falls outside normal policy (e.g. more than 30 days since delivery). Use this when a refund/replacement cannot be approved automatically.', 
    inputSchema: z.object({
        orderId: z.string(), 
        reason: z.string().describe('Why the customer is requesting this, and why it needs review'), 
        daysSinceDelivery: z.number(), 
    }),
    outputSchema: z.object({
        status: z.string(), 
        message: z.string(), 
        runId: z.string().optional()
    }), 
    execute: async ({orderId, reason, daysSinceDelivery}, context): Promise<{ status: string, message: string; runId?: string }> => {
      const workflow = context?.mastra?.getWorkflow('refundEscalationWorkflow')
      
      if (!workflow) {
        throw new Error('refundEscalationWorkflow is not registered on the Mastra instance')
      }
      
      const run = await workflow.createRun()  //its async
       

      const result = await run.start({
        inputData: {orderId, reason, daysSinceDelivery}, 
      })

      if (result.status === 'suspended') {
        return {
            status: 'pending_review', 
            message: `Your request for order ${orderId} has been sent for meanual review. We'll follow up once it's decided.`, 
            runId: run.runId, 
        }
      }
      
      return {
         status: result.status, 
         message: result.status === 'success' ? JSON.stringify(result.result) : 'Could not process the request.', 
      }
    },
})