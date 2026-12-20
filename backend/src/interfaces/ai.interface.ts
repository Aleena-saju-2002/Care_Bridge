// Everything the AI document check (RAG) works with.
// The service only knows these interfaces; infrastructure/ai/gemini.client.ts is today's AI provider.

// ---------- Tools (ports) ----------

export interface FileContent {
  buffer: Buffer;
  mimeType: string;
}

// Reads an uploaded file back (today: from the private uploads folder on disk)
export interface IUploadedFileReader {
  read(folder: string, fileName: string): Promise<FileContent | null>; // null = file not found
}

// A large language model (LLM): reads documents and answers in JSON
export interface ILanguageModel {
  readonly modelName: string;
  extractText(file: FileContent): Promise<string>; // PDF or image -> plain text
  generateJson<T>(prompt: string): Promise<T>;
}

// Turns text into vectors (lists of numbers). Similar meaning -> similar vectors.
export type EmbeddingKind = 'document' | 'query';
export interface IEmbeddingService {
  embed(texts: string[], kind: EmbeddingKind): Promise<number[][]>;
}

// Runs the check for one medical request
export interface IMedicalDocumentVerifier {
  runInBackground(requestId: string): void;
  run(requestId: string): Promise<void>;
  rerun(requestId: string): Promise<void>; // throws if the AI is off or already running
}

// ---------- The saved report ----------

export type AiVerificationStatus = 'running' | 'completed' | 'failed' | 'disabled';
export type AiVerdict = 'match' | 'partial' | 'mismatch' | 'not_found';

// Where the AI found its proof
export interface AiSource {
  document: string; // e.g. "Medical report"
  excerpt: string; // a short piece of the document text
}

// One form detail compared with the documents
export interface AiCheck {
  key: string; // e.g. "medicalCondition"
  label: string; // e.g. "Medical condition"
  claimed: string; // what the patient typed in the form
  found: string; // what the documents say
  verdict: AiVerdict;
  explanation: string;
  sources: AiSource[];
}

export interface AiDocumentRead {
  field: string;
  label: string;
  characters: number; // 0 = no readable text
}

export interface AiVerificationReport {
  status: AiVerificationStatus;
  score: number | null; // 0-100, null when not finished
  summary: string; // short summary of the medical documents
  flags: string[]; // things the reviewer should look at
  checks: AiCheck[];
  documentsRead: AiDocumentRead[];
  model: string;
  error: string;
  checkedAt: Date;
}