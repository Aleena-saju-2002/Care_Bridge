import fs from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';
import multer, { FileFilterCallback } from 'multer';
import { Request } from 'express';
import { config } from '../config/env';

// Reusable Multer setup for every upload form (hospital documents, medical documents).
// The folder and the size limits come from .env (UPLOAD_DIR, HOSPITAL_DOC_MAX_MB, MEDICAL_DOC_MAX_MB).

type FileFilter = (file: Express.Multer.File) => Error | null; // null = file allowed

interface UploadOptions {
  folder: string; // sub-folder inside UPLOAD_DIR
  maxFileBytes: number;
  maxFiles: number;
  fileFilter: FileFilter;
}

export const createUploader = ({ folder, maxFileBytes, maxFiles, fileFilter }: UploadOptions) => {
  // Private folder: documents are never served as public static files
  const directory = path.resolve(process.cwd(), config.uploads.dir, folder);
  fs.mkdirSync(directory, { recursive: true });

  const upload = multer({
    storage: multer.diskStorage({
      destination: (_req, _file, callback) => callback(null, directory),
      // random name: the user's own file name is never used on disk
      filename: (_req, file, callback) => callback(null, `${randomUUID()}${path.extname(file.originalname).toLowerCase()}`),
    }),
    limits: { fileSize: maxFileBytes, files: maxFiles },
    fileFilter: (_req: Request, file, callback: FileFilterCallback) => {
      const error = fileFilter(file);
      if (error) return callback(error);
      callback(null, true);
    },
  });

  return { directory, upload };
};

export type UploadedFiles = Record<string, Express.Multer.File[]> | undefined;

// Multer files -> { fieldName: storedFileName }, so services never depend on Multer
export const toFileMap = (files: UploadedFiles): Record<string, string> => {
  const map: Record<string, string> = {};
  for (const [field, list] of Object.entries(files ?? {})) {
    if (list[0]) map[field] = list[0].filename;
  }
  return map;
};

// If the request fails after Multer saved the files, delete them (no orphan files on disk)
export async function removeUploadedFiles(files: UploadedFiles): Promise<void> {
  const all = Object.values(files ?? {}).flat();
  await Promise.all(all.map((file) => fs.promises.unlink(file.path).catch(() => undefined)));
}

// Deletes stored files by name (for example when the patient deletes an update)
export async function removeStoredFiles(directory: string, fileNames: string[]): Promise<void> {
  await Promise.all(
    fileNames.map((name) => fs.promises.unlink(path.join(directory, path.basename(name))).catch(() => undefined)),
  );
}