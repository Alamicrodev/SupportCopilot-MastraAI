import { createDocSearchTool } from "./doc-search-tool.ts"

//simple policy search tool created from the docSearchTool. 


export const policySearchTool = createDocSearchTool(
  'policy_docs',   //name of the document
  'Search store policy documents for returns, refunds, damaged items, or shipping rules.'
)


