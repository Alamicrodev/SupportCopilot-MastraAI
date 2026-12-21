import {mastra} from "./mastra/index.ts"


const agent = mastra.getAgentById("router-agent")  //registered in mastra/index.ts

const opts = {
  memory: { thread: `test-thread-${Date.now()}`, resource: 'test-user-mohid' }, // new thread, avoid mixing with old test data
}

console.log('call 1...')
await agent.generate('Hi, I ordered ORD-1002 last week.', opts)
console.log('call 2...')
await agent.generate('By the way, my package arrived a bit dented on one corner.', opts)
console.log('call 3...')
await agent.generate("What's the weather like today?", opts)
console.log('call 4...')
await agent.generate('Do you have a student discount program?', opts)
console.log('call 5...')
await agent.generate('What are your store hours?', opts)
console.log('call 6...')
await agent.generate('Do you ship internationally?', opts)
console.log('call 7...')
await agent.generate('Can I change my shipping address?', opts)
console.log('call 8...')
await agent.generate('How long does standard shipping take?', opts)
console.log('call 9 (final)...')

console.time('single-call')
const res = await agent.generate('So what should I do about that damage I mentioned?', opts)
console.timeEnd('single-call')
console.log(res.text)



// Every agent.generate() call is a fresh request to the LLM with no built-in awareness of previous calls in your script.
// unless you pass in the messageOptions {thread, resource}, 
// thread is essentially the unique code representing a single chat. 
// and resource is the unique code representing a single user. 
// without these, neither of persisting memory features like workingMemory, semanticRecall and lastMessages. None of them will work. 

