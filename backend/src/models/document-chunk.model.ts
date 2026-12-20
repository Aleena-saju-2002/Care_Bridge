import { Schema, model } from 'mongoose';
import IDocumentChunk from '../interfaces/models/document-chunk.interface';

// Pieces of the uploaded medical documents + their vectors.
// Kept per request, so the check can be re-run and later questions can search them.
const documentChunkSchema = new Schema<IDocumentChunk>(
  {
    requestId: { type: Schema.Types.ObjectId, ref: 'MedicalRequest', required: true, index: true },
    field: { type: String, required: true },
    chunkIndex: { type: Number, required: true },
    text: { type: String, required: true },
    embedding: { type: [Number], required: true },
  },
  { timestamps: true },
);

const DocumentChunkModel = model<IDocumentChunk>('DocumentChunk', documentChunkSchema);

export default DocumentChunkModel;