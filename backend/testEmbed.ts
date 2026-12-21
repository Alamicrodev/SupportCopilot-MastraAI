import { ModelRouterEmbeddingModel } from '@mastra/core/llm'

const embedder = new ModelRouterEmbeddingModel('google/gemini-embedding-001')
const res = await embedder.doEmbed({ values: ['hello'] })
console.log('dimension:', res.embeddings[0].length)