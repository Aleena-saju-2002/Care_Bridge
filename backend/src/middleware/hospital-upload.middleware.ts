import { HttpStatus } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import AppError from '../errors/app.error';
import { config } from '../config/env';
import { createUploader } from './upload.factory';

const DOCUMENT_TYPES = new Set(['application/pdf', 'image/jpeg', 'image/png']);

const { directory, upload } = createUploader({
  folder: 'hospitals',
  maxFileBytes: config.uploads.hospitalMaxFileBytes, // HOSPITAL_DOC_MAX_MB in .env
  maxFiles: 7,
  fileFilter: (file) => (DOCUMENT_TYPES.has(file.mimetype) ? null : new AppError(MESSAGES.FILE.TYPE, HttpStatus.BAD_REQUEST)),
});

// Private folder of hospital documents (the admin opens them through an admin-only route)
export const HOSPITAL_UPLOAD_DIR = directory;

export const hospitalDocuments = upload.fields([
  { name: 'registrationCertificate', maxCount: 1 },
  { name: 'license', maxCount: 1 },
  { name: 'idProof', maxCount: 1 },
  { name: 'addressProof', maxCount: 1 },
  { name: 'nabhCertificate', maxCount: 1 },
  { name: 'governmentCertificate', maxCount: 1 },
  { name: 'bankProof', maxCount: 1 },
]);