import { MDocument } from '@mastra/rag'
import { LibSQLVector } from '@mastra/libsql'
import { PgVector } from '@mastra/pg'
import {embeddingModel} from '../embedder'
import { embedMany } from 'ai'
import fs from 'node:fs'
import crypto from 'node:crypto' 


//reusable: function embeds(turns to vector) chunks a docs/terms & conditions file and stores in db 



//connection to the db 
// const vectorStore = new LibSQLVector({
//     id: 'libsql-vector',
//     url: `file:${process.env.DB_PATH}`, 
// })

const vectorStore = new PgVector({
    id: 'pg-vector-ingestdoc', 
    connectionString: process.env.DATABASE_URL!,
})

 
type IngestOptions = {
    filePath: string 
    indexName: string 
    type?: 'markdown' | 'text'
    maxSize?: number    //perchunk 
}

export async function ingestDocument({
    filePath, 
    indexName, 
    type= 'markdown', 
    maxSize = 300
}: IngestOptions) {

   try {
        //deletes the previous policy docs vectors if they exist
        try {
            await vectorStore.deleteIndex({ indexName })
        }
        catch {
            // Index didn't exist, ignore
        }
        
        //getting rawtext from file.
        const rawText = fs.readFileSync(filePath, 'utf-8')

        //helps produce cleaner chunk boundaries by wrapping, because its aware of markdown/text structure. 
        //better than splitting blindly by character count. 
        const doc = 
            type === 'markdown' ? MDocument.fromMarkdown(rawText) : MDocument.fromText(rawText)

        //splits the doc into pieces of roughly maxSize characters 
        //trying to respect section boundaries
        const chunks = await doc.chunk({
            strategy: type === 'markdown' ? 'markdown' : 'recursive', 
            maxSize,
        })


        //takes an array of strings and returns an array of vectors, one per chunk, in one batched call.
        const { embeddings } = await embedMany({
            model: embeddingModel,
            values: chunks.map((c) => c.text),
        })

        // a vector index is like a table, but specifically structured for fast similarity search.
        await vectorStore.createIndex({
            indexName,         //keeps it separate from wherever semantic recall stores its own conversation embeddings, even though both live in the same physical file.
            dimension: 768,   //embedding model output size 
        }).catch(() => {
            //index likely already exists - fine, continue 
        })

    
        // Deterministic IDs based on source + chunk index(always the same output), so re-running
        // this on the same file overwrites existing rows instead of duplicating them
        const ids = chunks.map((_, i) => 
        crypto.createHash('sha256').update(`${filePath}-${i}`).digest('hex')
        )
        
        //writes the vectors in, paired with metadata containing the original texts, and unique ids.
        await vectorStore.upsert({
            indexName, 
            vectors: embeddings, 
            metadata: chunks.map((c) => ({text: c.text, source: filePath})),
            ids, 
        })

        console.log(`Ingested ${chunks.length} chunks from ${filePath} into "${indexName}"`)

   }
   finally {
          await vectorStore.disconnect();
   }
   
    // This is how it looks like in db: 
    // CREATE TABLE policy_docs (
    //   id        TEXT PRIMARY KEY,
    //   vector    F32_BLOB(768),   -- the 768-number embedding, stored as a binary blob
    //   metadata  TEXT             -- JSON string, e.g. {"text": "Approved claims receive a free replacement."}
    // );

    // CREATE INDEX policy_docs_vector_idx
    //   ON policy_docs
    //   USING hnsw (vector);

}