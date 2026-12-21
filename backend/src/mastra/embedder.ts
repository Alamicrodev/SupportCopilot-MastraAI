import { google } from '@ai-sdk/google'
import { wrapEmbeddingModel } from 'ai';
import { defaultEmbeddingSettingsMiddleware } from 'ai';


//wraps the embedding model so it returns the output in specifically 768 dimensions, 
//useful for semantic recall memory, and rag lookup from docs (when we convert the msg to vectors or doc to vector)

export const embeddingModel = wrapEmbeddingModel({
  model: google.embedding('gemini-embedding-001'),
  middleware: defaultEmbeddingSettingsMiddleware({
    settings: {
      providerOptions: {
        google: {
          outputDimensionality: 768,
          taskType: 'RETRIEVAL_DOCUMENT',
        },
      },
    },
  }),
});


