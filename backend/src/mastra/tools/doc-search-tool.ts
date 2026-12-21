import { createTool } from '@mastra/core/tools'
import { z } from 'zod'
import { LibSQLVector } from '@mastra/libsql'
import { embeddingModel } from '../embedder.ts'
import { embed } from 'ai'

//A general function that returns a doc search tool that can be re-used for any document rag. 

//reference to the db
const vectorStore = new LibSQLVector({
  id: 'libsql-vector',
  url: `file:${process.env.DB_PATH}`,
})


export function createDocSearchTool(indexName: string, description: string) {
  return createTool({
    id: `${indexName}-search`,
    description,
    inputSchema: z.object({ query: z.string() }),
    outputSchema: z.object({ results: z.array(z.string()) }),
    execute: async ({ query }) => {             //this is the function that the agent will execute 
      const { embedding } = await embed({
          model: embeddingModel,
          value: query,
        })    //embed the query (turn to vectors)
      const matches = await vectorStore.query({ indexName, queryVector: embedding, topK: 3 })   //finds the similar chunks from the vector db, topK: 3  "give me the 3 best matches" 
      return { results: matches.map((m) => m.metadata?.text as string) }   //each matched vector contains the metadata, where the orignal chunk text was stored, we return that now. 
    },
  })
}
