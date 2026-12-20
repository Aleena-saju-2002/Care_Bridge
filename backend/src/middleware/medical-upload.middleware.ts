import { HttpStatus } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import AppError from '../errors/app.error';
import { config } from '../config/env';
import { createUploader } from './upload.factory';
import { UPLOAD_FOLDERS } from '../constants/uploads';

const DOCUMENT_TYPES = new Set(['application/pdf', 'image/jpeg', 'image/png']);
const IMAGE_TYPES = new Set(['image/jpeg', 'image/png']);

const { directory, upload } = createUploader({
    folder: UPLOAD_FOLDERS.MEDICAL_REQUESTS,
  maxFileBytes: config.uploads.medicalMaxFileBytes, // MEDICAL_DOC_MAX_MB in .env
  maxFiles: 7,
  fileFilter: (file) => {
    if (file.fieldname === 'patientPhoto' && !IMAGE_TYPES.has(file.mimetype)) {
      return new AppError(MESSAGES.FILE.PHOTO_TYPE, HttpStatus.BAD_REQUEST);
    }
    return DOCUMENT_TYPES.has(file.mimetype) ? null : new AppError(MESSAGES.FILE.TYPE, HttpStatus.BAD_REQUEST);
  },
});

// Private folder: these files are medical / identity documents, never served publicly
export const MEDICAL_UPLOAD_DIR = directory;

export const medicalDocuments = upload.fields([
  { name: 'medicalReport', maxCount: 1 },
  { name: 'hospitalEstimate', maxCount: 1 },
  { name: 'idProof', maxCount: 1 },
  { name: 'patientPhoto', maxCount: 1 },
  { name: 'doctorLetter', maxCount: 1 },
  { name: 'incomeCertificate', maxCount: 1 },
  { name: 'insuranceDocument', maxCount: 1 },
]);