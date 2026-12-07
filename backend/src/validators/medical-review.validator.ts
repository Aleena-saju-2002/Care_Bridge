import AppError from '../errors/app.error';
import { HttpStatus } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import { MAX_REVIEW_TEXT, MEDICAL_DOCUMENT_FIELDS, MedicalDocumentField } from '../constants/medical';

// Optional note when approving
export const cleanNote = (value: unknown): string => {
  const note = typeof value === 'string' ? value.trim() : '';
  if (note.length > MAX_REVIEW_TEXT) throw new AppError(MESSAGES.MEDICAL_REVIEW.TEXT_TOO_LONG, HttpStatus.BAD_REQUEST);
  return note;
};

// Required reason when rejecting
export const requireReason = (value: unknown): string => {
  const reason = cleanNote(value);
  if (!reason) throw new AppError(MESSAGES.MEDICAL_REVIEW.REASON_REQUIRED, HttpStatus.BAD_REQUEST);
  return reason;
};

export const requireDocumentField = (field: string): MedicalDocumentField => {
  if (!(MEDICAL_DOCUMENT_FIELDS as readonly string[]).includes(field)) {
    throw new AppError(MESSAGES.MEDICAL_REVIEW.INVALID_DOCUMENT, HttpStatus.BAD_REQUEST);
  }
  return field as MedicalDocumentField;
};