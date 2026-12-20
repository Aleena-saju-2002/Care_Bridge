import { EmbeddingKind, FileContent, IEmbeddingService, ILanguageModel } from '../../interfaces/ai.interface';

// Values from .env (config.ai)
export interface GeminiSettings {
  apiKey: string;
  baseUrl: string; // https://generativelanguage.googleapis.com/v1beta
  chatModel: string; // e.g. gemini-3.5-flash
  embeddingModel: string; // e.g. gemini-embedding-001
  timeoutMs: number;
}

interface GeminiPart {
  text?: string;
  thought?: boolean;
}
interface GenerateResponse {
  candidates?: { content?: { parts?: GeminiPart[] }; finishReason?: string }[];
  promptFeedback?: { blockReason?: string };
}
interface EmbedResponse {
  embeddings?: { values: number[] }[];
}

const EMBEDDING_SIZE = 768; // short vectors: smaller to store, still good for search
const EMBED_BATCH = 100; // the API takes at most 100 texts per call
const RETRY_STATUSES = new Set([429, 500, 503]); // too many requests / server busy
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const EXTRACT_PROMPT = [
  'You are an OCR tool. Copy ALL the text in this document exactly as written.',
  'Keep line breaks. Write tables row by row. Read handwriting as well as you can.',
  'Do not add comments, summaries or explanations. If there is no readable text, reply with nothing.',
].join(' ');

// Vectors of length 1, so cosine similarity works the same for every model
const normalize = (vector: number[]) => {
  const length = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0)) || 1;
  return vector.map((value) => value / length);
};

/**
 * Google Gemini API (REST, no extra package: Node's built-in fetch).
 * ONE class, TWO interfaces: it is the language model AND the embedding service.
 * The API key is only ever sent in the x-goog-api-key header (never in the URL or logs).
 */
export default class GeminiClient implements ILanguageModel, IEmbeddingService {
  constructor(private readonly _settings: GeminiSettings) {}

  get modelName(): string {
    return this._settings.chatModel;
  }

  async extractText(file: FileContent): Promise<string> {
    const response = await this.post<GenerateResponse>(`models/${this._settings.chatModel}:generateContent`, {
      contents: [
        {
          role: 'user',
          parts: [{ text: EXTRACT_PROMPT }, { inlineData: { mimeType: file.mimeType, data: file.buffer.toString('base64') } }],
        },
      ],
      generationConfig: { temperature: 0 },
    });
    return this.readText(response);
  }

  async generateJson<T>(prompt: string): Promise<T> {
    const response = await this.post<GenerateResponse>(`models/${this._settings.chatModel}:generateContent`, {
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0, responseMimeType: 'application/json' },
    });
    const text = this.readText(response).replace(/^```(?:json)?\s*|\s*```$/g, '');
    try {
      return JSON.parse(text) as T;
    } catch {
      throw new Error('The AI answer was not valid JSON.');
    }
  }

  async embed(texts: string[], kind: EmbeddingKind): Promise<number[][]> {
    const model = this._settings.embeddingModel;
    const isV2 = model.includes('embedding-2'); // v2 uses text prefixes instead of taskType
    const vectors: number[][] = [];

    for (let i = 0; i < texts.length; i += EMBED_BATCH) {
      const batch = texts.slice(i, i + EMBED_BATCH);
      const response = await this.post<EmbedResponse>(`models/${model}:batchEmbedContents`, {
        requests: batch.map((text) => ({
          model: `models/${model}`,
          content: { parts: [{ text: isV2 ? (kind === 'query' ? `task: search result | query: ${text}` : `title: none | text: ${text}`) : text }] },
          ...(isV2 ? {} : { taskType: kind === 'query' ? 'RETRIEVAL_QUERY' : 'RETRIEVAL_DOCUMENT' }),
          outputDimensionality: EMBEDDING_SIZE,
        })),
      });
      const embeddings = response.embeddings ?? [];
      if (embeddings.length !== batch.length) throw new Error('The embedding answer had the wrong number of vectors.');
      vectors.push(...embeddings.map((item) => normalize(item.values)));
    }
    return vectors;
  }

  // ---------- helpers ----------

  private readText(response: GenerateResponse): string {
    if (response.promptFeedback?.blockReason) throw new Error(`The AI refused the input (${response.promptFeedback.blockReason}).`);
    const parts = response.candidates?.[0]?.content?.parts ?? [];
    return parts.filter((part) => !part.thought).map((part) => part.text ?? '').join('').trim();
  }

  // POST with a timeout, and up to 3 tries when Google says "too many requests" or "busy"
  private async post<T>(path: string, body: unknown): Promise<T> {
    for (let attempt = 1; ; attempt += 1) {
      const response = await fetch(`${this._settings.baseUrl}/${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': this._settings.apiKey },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(this._settings.timeoutMs),
      });
      if (response.ok) return (await response.json()) as T;

      if (RETRY_STATUSES.has(response.status) && attempt < 3) {
        await wait(attempt * 4000); // 4s, then 8s
        continue;
      }
      const details = (await response.json().catch(() => null)) as { error?: { message?: string } } | null;
      throw new Error(`Gemini API error ${response.status}: ${details?.error?.message?.slice(0, 200) ?? response.statusText}`);
    }
  }
}