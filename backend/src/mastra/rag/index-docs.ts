import { ingestDocument } from "./ingest.ts";

//chnking our policy document by calling the ingest doc function.


await ingestDocument({
    filePath: './src/mastra/data/policy.md', 
    indexName: 'policy_docs',
})


 


