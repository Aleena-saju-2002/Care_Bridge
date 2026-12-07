// The 7 file fields of a medical request (used for saving and for opening documents)
export const MEDICAL_DOCUMENT_FIELDS = [
  'medicalReport',
  'hospitalEstimate',
  'idProof',
  'patientPhoto',
  'doctorLetter',
  'incomeCertificate',
  'insuranceDocument',
] as const;

export type MedicalDocumentField = (typeof MEDICAL_DOCUMENT_FIELDS)[number];

export const MAX_REVIEW_TEXT = 500; // longest approval note / rejection reason