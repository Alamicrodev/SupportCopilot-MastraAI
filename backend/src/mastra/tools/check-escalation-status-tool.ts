import { createTool } from '@mastra/core/tools'
import { z } from 'zod'

export const checkEscalationStatusTool = createTool({
    id: 'check-escalation-status',
    description: 'Check the current status of a previously submitted refund/replacement escalation, given its runId.', 
    inputSchema: z.object({
        runId: z.string(), 
    }), 
    outputSchema: z.object({
        status: z.string(), 
        result: z.string().optional(), 
    }), 
    execute: async ({ runId }, context) => {
         const workflow = context?.mastra?.getWorkflow('refundEscalationWorkflow')
         if (!workflow) {
            throw new Error("refundEscalationWorkflow is not registered on the Mastra instance")
         }

         const stored = await workflow.getWorkflowRunById(runId)

        if (!stored) {
           throw new Error(`No workflow run found for ${runId}`)
        }


        return {
            status: stored.status,
            result: stored.status === 'success'? JSON.stringify(stored.result?.message) : '',
        }
    }
})