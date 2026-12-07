import fs from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';
import multer from 'multer';
import { HttpStatus } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import AppError from '../errors/app.error';

// Private folder: these files are medical / identity documents, never served publicly
export const MEDICAL_UPLOAD_DIR = path.resolve(process.cwd(), 'private-uploads', 'medical-requests');
fs.mkdirSync(MEDICAL_UPLOAD_DIR, { recursive: true });

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB per file (as shown on the form)
const DOCUMENT_TYPES = new Set(['application/pdf', 'image/jpeg', 'image/png']);
const IMAGE_TYPES = new Set(['image/jpeg', 'image/png']);

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => callback(null, MEDICAL_UPLOAD_DIR),
  // random name: the user's file name is never used on disk
  filename: (_req, file, callback) => callback(null, `${randomUUID()}${path.extname(file.originalname).toLowerCase()}`),
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE, files: 7 },
  fileFilter: (_req, file, callback) => {
    if (file.fieldname === 'patientPhoto' && !IMAGE_TYPES.has(file.mimetype)) {
      return callback(new AppError(MESSAGES.FILE.PHOTO_TYPE, HttpStatus.BAD_REQUEST));
    }
    if (!DOCUMENT_TYPES.has(file.mimetype)) {
      return callback(new AppError(MESSAGES.FILE.TYPE, HttpStatus.BAD_REQUEST));
    }
    callback(null, true);
  },
});

export const medicalDocuments = upload.fields([
  { name: 'medicalReport', maxCount: 1 },
  { name: 'hospitalEstimate', maxCount: 1 },
  { name: 'idProof', maxCount: 1 },
  { name: 'patientPhoto', maxCount: 1 },
  { name: 'doctorLetter', maxCount: 1 },
  { name: 'incomeCertificate', maxCount: 1 },
  { name: 'insuranceDocument', maxCount: 1 },
]);

// If the request fails after Multer saved the files, delete them (no orphan files on disk)
export async function removeUploadedFiles(files: Record<string, Express.Multer.File[]> | undefined): Promise<void> {
  const all = Object.values(files ?? {}).flat();
  await Promise.all(all.map((file) => fs.promises.unlink(file.path).catch(() => undefined)));
}