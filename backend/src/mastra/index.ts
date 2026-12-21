import { Mastra } from '@mastra/core'
import { LibSQLStore } from '@mastra/libsql'
import { PostgresStore} from '@mastra/pg'
import { billingAgent } from './agents/billing-agent.ts'
import { generalAgent } from './agents/general-agent.ts'
import { MastraStorageExporter, Observability } from '@mastra/observability'
import {refundEscalationWorkflow} from './workflows/refund-escalation-workflow.ts'
import { routerAgent } from './agents/router-agent.ts'
import { supportMcpServer } from './mcp/server.ts'
import { researchAgent } from './agents/research-agent.ts'

//The central hub of your app with Mastra Instance.

export const mastra = new Mastra({   //Mastra instance: the central hub of your app.
  agents: { routerAgent , billingAgent, generalAgent, researchAgent  },   
  workflows: {refundEscalationWorkflow},    //workflows        
  // storage: new LibSQLStore({       //will replace with Pernstack postgress
  //   id: 'libsql-storage', 
  //   url: `file:${process.env.DB_PATH}`,
  // }), 
  storage: new PostgresStore({        //for production stuff lol 
    id: 'pg-storage',
    connectionString: process.env.DATABASE_URL!, 
  }), 
  observability: new Observability({    //proper class you instantiate, this is what actually wires up the tracing pipeline internally.
     //configSelector:          //basically a fuction that helps decide which selector to choose. 
     configs: {                 //can define multiple named observability configs (e.g., one for dev, one for prod, routed to different places)
      default: {                //default is just the one Mastra uses when nothing else is specified.
        serviceName: 'support-copilot',      //just a label attached to every trace, useful once you have multiple services or agents to distinguish between.
        exporters: [new MastraStorageExporter()]  //list of destinations traces get sent to.
      },                                          //MastraStorageExporter writes traces into whatever you set as storage, which is exactly what Studio reads from.
     }
  }),
  mcpServers: {supportMcpServer}
}) 
  


// storage sits on the Mastra instance itself, not on an individual agent.
// that's deliberate, because traces, workflow snapshots, and eval data all belong to the whole app, not one agent.
// Mastra automatically creates the tables it needs on startup.


   
