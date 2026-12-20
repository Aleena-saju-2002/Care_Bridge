import IDocumentChunk from '../models/document-chunk.interface';
import IBaseRepository from './base.repository.interface';

export interface NewDocumentChunk {
  field: string;
  chunkIndex: number;
  text: string;
  embedding: number[];
}

// The vector store: save and load the document pieces of one medical request
export default interface IDocumentChunkRepository extends IBaseRepository<IDocumentChunk> {
  replaceForRequest(requestId: string, chunks: NewDocumentChunk[]): Promise<void>; // delete old + save new
  findByRequest(requestId: string): Promise<IDocumentChunk[]>;
}