import fs from 'fs';
import path from 'path';
import { FileContent, IUploadedFileReader } from '../interfaces/ai.interface';

const MIME_TYPES: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
};

// Reads uploaded files from the private uploads folder on disk.
// (When files move to S3, only this class changes: write an S3 reader and change one line in container.ts.)
export default class LocalFileReader implements IUploadedFileReader {
  constructor(private readonly _baseDir: string) {}

  async read(folder: string, fileName: string): Promise<FileContent | null> {
    const filePath = path.join(this._baseDir, folder, path.basename(fileName)); // basename stops "../" tricks
    try {
      const buffer = await fs.promises.readFile(filePath);
      const mimeType = MIME_TYPES[path.extname(fileName).toLowerCase()] ?? 'application/octet-stream';
      return { buffer, mimeType };
    } catch {
      return null;
    }
  }
}