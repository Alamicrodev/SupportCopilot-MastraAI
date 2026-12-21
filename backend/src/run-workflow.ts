import {mastra} from './mastra/index.ts'


//runs the workflow script
//running manually instead of running from the actual chatbot. 

const workflow = mastra.getWorkflow('refundEscalationWorkflow') //get the workflow 
const run = await workflow.createRun()   //its an async fuction 


const result = await run.start({
    inputData: {
        orderId: 'ORD-2001',
        reason: 'Item damaged, but customer is 45 days past delivery',
        daysSinceDelivery: 45, 
    },
})

console.log('Status:', result.status)
console.log('Run ID:', run.runId)




