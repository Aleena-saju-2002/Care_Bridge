import { injectable } from 'tsyringe';
import { Types } from 'mongoose';
import DocumentChunkModel from '../models/document-chunk.model';
import IDocumentChunk from '../interfaces/models/document-chunk.interface';
import IDocumentChunkRepository, {
  NewDocumentChunk,
} from '../interfaces/repositories/document-chunk.repository.interface';
import BaseRepository from './base.repository';

// findById, findAll, create, updateById, deleteById, count: inherited from BaseRepository
@injectable()
export default class DocumentChunkRepository extends BaseRepository<IDocumentChunk> implements IDocumentChunkRepository {
  constructor() {
    super(DocumentChunkModel);
  }

  // A re-run replaces the old pieces (documents are read again from scratch)
  async replaceForRequest(requestId: string, chunks: NewDocumentChunk[]): Promise<void> {
    if (!this.isValidId(requestId)) return;
    const id = new Types.ObjectId(requestId);
    await this._model.deleteMany({ requestId: id });
    if (chunks.length > 0) await this._model.insertMany(chunks.map((chunk) => ({ ...chunk, requestId: id })));
  }

  findByRequest(requestId: string): Promise<IDocumentChunk[]> {
    if (!this.isValidId(requestId)) return Promise.resolve([]);
    return this.findMany({ requestId: new Types.ObjectId(requestId) }, { field: 1, chunkIndex: 1 });
  }
}