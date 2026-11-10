import AppError from '../errors/app.error';
import { HttpStatus } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import { requireFields } from '../utils/validate';

export const MIN_PASSWORD_LENGTH = 6;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const HOSPITAL_TEXT_FIELDS = [
  'hospitalName', 'registrationNumber', 'yearEstablished', 'website', 'phone',
  'address', 'city', 'district', 'pincode', 'state',
  'representativeName', 'representativeDesignation', 'representativePhone', 'representativeEmail',
  'accountHolderName', 'bankName', 'accountNumber', 'ifscCode', 'accountType',
] as const;

const REQUIRED_DOCUMENTS = ['registrationCertificate', 'license', 'idProof', 'addressProof', 'bankProof'];

export function validateHospitalRegistration(body: Record<string, string>, files: Record<string, string>): void {
  const required = HOSPITAL_TEXT_FIELDS.filter((field) => field !== 'website');
  requireFields(body, [...required, 'password']);

  if (!EMAIL_REGEX.test(body.representativeEmail.trim())) {
    throw new AppError(MESSAGES.VALIDATION.INVALID_EMAIL, HttpStatus.BAD_REQUEST);
  }
  if (body.password.length < MIN_PASSWORD_LENGTH) {
    throw new AppError(MESSAGES.VALIDATION.PASSWORD_SHORT, HttpStatus.BAD_REQUEST);
  }
  for (const doc of REQUIRED_DOCUMENTS) {
    if (!files[doc]) throw new AppError(MESSAGES.HOSPITAL.DOC_REQUIRED(doc), HttpStatus.BAD_REQUEST);
  }
}

export function pickHospitalFields(body: Record<string, string>): Record<string, string> {
  const picked: Record<string, string> = {};
  for (const field of HOSPITAL_TEXT_FIELDS) {
    if (body[field] !== undefined) picked[field] = String(body[field]).trim();
  }
  return picked;
}