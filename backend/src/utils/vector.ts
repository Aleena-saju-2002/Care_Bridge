// Small vector helpers for the RAG search

// Cosine similarity: 1 = same meaning, 0 = unrelated
export function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i += 1) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

// The `k` items whose vectors are closest to the query vector (best first)
export function topK<T extends { embedding: number[] }>(query: number[], items: T[], k: number) {
  return items
    .map((item) => ({ item, score: cosineSimilarity(query, item.embedding) }))
    .sort((x, y) => y.score - x.score)
    .slice(0, k);
}