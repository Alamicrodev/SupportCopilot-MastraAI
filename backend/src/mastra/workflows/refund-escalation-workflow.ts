import {createStep, createWorkflow} from '@mastra/core/workflows'
import {z} from 'zod'

//checks if a refund request requires humana approval,
//waits for human approval and then moves forward. 



// Step 1: check if this needs human approval 
// needs approval if delivery was over a month. 
const checkApprovalNeeded = createStep({
    id: 'check-approval-needed', 
    inputSchema: z.object({
        orderId: z.string(), 
        reason: z.string(), 
        daysSinceDelivery: z.number(),
    }), 
    outputSchema: z.object({
        needsApproval: z.boolean(), 
        orderId: z.string(), 
        reason: z.string(), 
    }), 
    execute: async ({inputData}) => {
        const needsApproval = inputData.daysSinceDelivery > 30
        return {
            needsApproval, 
            orderId: inputData.orderId, 
            reason: inputData.reason, 
        }
    }
})


// Step 2: suspend and wait for human decision
const humanAproval = createStep({
    id: 'human-approval', 
    inputSchema: z.object({
        needsApproval: z.boolean(), 
        orderId: z.string(), 
        reason: z.string(),
    }), 
    resumeSchema: z.object({    
        approved: z.boolean(),
        note: z.string().optional(), 
    }), 
    outputSchema: z.object({
        approved: z.boolean(), 
        orderId:z.string(),
        note: z.string().optional(),
    }), 
    execute: async ({ inputData, resumeData, suspend }) => {
        //if refund does not need approval 
        if (!inputData.needsApproval) {
            return {approved: true, orderId: inputData.orderId} 
        }

        //if needs approval but not approved yet
        if (!resumeData) {   
            // this console.log is placeholder where you write actual code, eg adding to the database of approvals or something else(like a slack message or email message with buttons). 
            console.log(`[ESCALATION] Order ${inputData.orderId} needs human approval: ${inputData.reason}`)
            await suspend({})   //Nothing proceeds until someone resumes it with resumeData passed in. Here workflow is paused with a snapshot data saved in db, so it persists even across server restarts.
                                //here mastra stops execution, saves data at this point 
                                //when resume function is executed again. 


            //if for some reason stops right here return this
            return {approved: false, orderId: inputData.orderId}
        }

        //otherwise return whatever was passed in resume data. 
        return {
            approved: resumeData.approved, 
            orderId: inputData.orderId, 
            note: resumeData.note
        }
    },
})


// Step 3: act on the decision 
const finalizeRefund = createStep({
    id: 'finalize-refund',
    inputSchema: z.object({
        approved: z.boolean(), 
        orderId: z.string(), 
        note: z.string().optional(), 
    }), 
    outputSchema: z.object({
        message: z.string(),
    }), 
    execute: async ({inputData}) => {
        if (inputData.approved) {
            return {message: `Refund approved for order ${inputData.orderId}. ${inputData.note ?? ''}  `}
        }
        return {message: `Refund denied for order ${inputData.orderId}. ${inputData.note ?? ''} `}
    },
})




//actual workflow 
export const refundEscalationWorkflow = createWorkflow({
    id: 'refund-escalation', 
    inputSchema: z.object({
        orderId: z.string(), 
        reason: z.string(), 
        daysSinceDelivery: z.number(), 
    }), 
    outputSchema: z.object({
        message: z.string(), 
    }),
})
  .then(checkApprovalNeeded)
  .then(humanAproval)
  .then(finalizeRefund)
  .commit()