// ===========================================
// Embedding Generation
// ===========================================

import { getGeminiClient } from './gemini';

// -------------------------------------------
// Generate Embedding
// -------------------------------------------

export async function generateEmbedding(text: string): Promise<number[]> {
  const client = getGeminiClient();
  const model = client.getGenerativeModel({ model: 'text-embedding-004' });

  const result = await model.embedContent(text);
  return result.embedding.values;
}

// -------------------------------------------
// Generate Embedding for User Profile
// -------------------------------------------

export async function generateProfileEmbedding(
  searchableContext: string
): Promise<number[]> {
  if (!searchableContext || searchableContext.trim() === '') {
    throw new Error('Searchable context is required for embedding generation');
  }

  return generateEmbedding(searchableContext);
}

// -------------------------------------------
// Generate Embedding for Search Query
// -------------------------------------------

export async function generateQueryEmbedding(
  semanticQuery: string
): Promise<number[]> {
  if (!semanticQuery || semanticQuery.trim() === '') {
    throw new Error('Semantic query is required for embedding generation');
  }

  return generateEmbedding(semanticQuery);
}

// -------------------------------------------
// Batch Embedding (for multiple texts)
// -------------------------------------------

export async function generateBatchEmbeddings(
  texts: string[]
): Promise<number[][]> {
  const embeddings = await Promise.all(
    texts.map((text) => generateEmbedding(text))
  );
  return embeddings;
}
