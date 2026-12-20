import { Document, Types } from 'mongoose';

// One small piece of a patient's document, with its vector (the "vector store" of the RAG check)
export default interface IDocumentChunk extends Document {
  requestId: Types.ObjectId;
  field: string; // which document: medicalReport, hospitalEstimate, ...
  chunkIndex: number; // order inside that document
  text: string;
  embedding: number[]; // vector from the embedding model
  createdAt: Date;
  updatedAt: Date;
}