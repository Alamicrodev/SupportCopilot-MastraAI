import {mastra} from './mastra/index.ts'

//resumes the workflow after it has been paused
//simulates human-approval
//in real apps your will do this on an event maybe an api call from front-end approving the event.

const workflow = mastra.getWorkflow('refundEscalationWorkflow')
const run = await workflow.createRun({runId: '3ae794b0-9367-4d62-ab08-9aace7cd5870'})

const result = await run.resume({
    step: 'human-approval', 
    resumeData: {
        approved: true, 
        note: 'Approved as a one-time exception.',
    },
})

console.log('Status:', result.status)

//
if (result.status !== 'success') {
  throw new Error(`Workflow ended with status: ${result.status}`)
}

console.log('Final result:', result.result)
