// Everything about the medical request form that is not UI:
// the fields, the dropdown options, the checks for each step, and building the FormData.
// The rules match backend/src/validators/medical-request.validator.ts.
import { formatRupees } from '../../../utils/format';

export const GENDER_OPTIONS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
] as const;

export const BLOOD_GROUP_OPTIONS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((group) => ({
  value: group,
  label: group,
}));

export const TREATMENT_OPTIONS = [
  { value: 'surgery', label: 'Surgery' },
  { value: 'chemotherapy', label: 'Chemotherapy' },
  { value: 'radiation', label: 'Radiation therapy' },
  { value: 'transplant', label: 'Organ transplant' },
  { value: 'dialysis', label: 'Dialysis' },
  { value: 'medication', label: 'Long-term medication' },
  { value: 'emergency', label: 'Emergency care' },
  { value: 'other', label: 'Other' },
] as const;

export const treatmentLabel = (value: string): string =>
  TREATMENT_OPTIONS.find((option) => option.value === value)?.label ?? value;

export const LIMITS = {
  DESCRIPTION_MIN: 30,
  DESCRIPTION_MAX: 2000,
  TITLE_MIN: 10,
  TITLE_MAX: 120,
  STORY_MIN_WORDS: 5,
  STORY_MAX_WORDS: 3000,
  MAX_FILE_MB: 10,
  MAX_DEADLINE_DAYS: 365,
} as const;

export const STEPS = ['Personal Info', 'Financials', 'Review'] as const;

// ---------- Form shape ----------

export interface MedicalFormValues {
  patientName: string;
  dateOfBirth: string;
  gender: string;
  bloodGroup: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  medicalCondition: string;
  diagnosisDate: string;
  treatmentType: string;
    urgency: string;
  hospitalId: string;
  doctorName: string;
  treatmentDate: string;
  medicalDescription: string;
  estimatedTreatmentCost: string;
  insuranceCoverage: string;
  familyContribution: string;
  fundraisingGoal: string;
  campaignTitle: string;
  campaignStory: string;
  deadline: string; // optional, "YYYY-MM-DD" or ''
  declarationAccepted: boolean;
}

export type FieldName = keyof MedicalFormValues;

export const EMPTY_FORM: MedicalFormValues = {
  patientName: '', dateOfBirth: '', gender: '', bloodGroup: '', phone: '', email: '',
  address: '', city: '', state: '', pincode: '',
  medicalCondition: '', diagnosisDate: '', treatmentType: '', hospitalId: '', doctorName: '',
    medicalCondition: '', diagnosisDate: '', treatmentType: '', urgency: 'normal', hospitalId: '', doctorName: '',
  treatmentDate: '', medicalDescription: '',
  estimatedTreatmentCost: '', insuranceCoverage: '', familyContribution: '', fundraisingGoal: '',
  campaignTitle: '', campaignStory: '', deadline: '', declarationAccepted: false,
};

// ---------- Documents ----------

export type DocumentField =
  | 'medicalReport' | 'hospitalEstimate' | 'idProof' | 'patientPhoto'
  | 'doctorLetter' | 'incomeCertificate' | 'insuranceDocument';

export interface DocumentInfo {
  field: DocumentField;
  label: string;
  hint: string;
  required: boolean;
  imageOnly?: boolean;
}

export const DOCUMENTS: DocumentInfo[] = [
  { field: 'medicalReport', label: 'Medical Report', hint: 'PDF, JPG, PNG', required: true },
  { field: 'hospitalEstimate', label: 'Hospital Estimate', hint: 'PDF, JPG, PNG', required: true },
  { field: 'idProof', label: 'Govt. ID Proof', hint: 'Aadhaar, PAN, etc.', required: true },
  { field: 'patientPhoto', label: 'Patient Photograph', hint: 'Clear face, JPG/PNG', required: true, imageOnly: true },
  { field: 'doctorLetter', label: "Doctor's Letter", hint: 'PDF, JPG, PNG', required: false },
  { field: 'incomeCertificate', label: 'Income Certificate', hint: 'PDF, JPG, PNG', required: false },
  { field: 'insuranceDocument', label: 'Insurance Document', hint: 'PDF, JPG, PNG', required: false },
];

export type MedicalFiles = Partial<Record<DocumentField, File>>;
export type FormErrors = Partial<Record<FieldName | DocumentField, string>>;

const DOCUMENT_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];
const IMAGE_TYPES = ['image/jpeg', 'image/png'];

// Checked as soon as a file is chosen. Returns an error message, or '' if the file is fine.
export function checkFile(file: File, imageOnly = false): string {
  const allowed = imageOnly ? IMAGE_TYPES : DOCUMENT_TYPES;
  if (!allowed.includes(file.type)) return imageOnly ? 'Please choose a JPG or PNG image.' : 'Please choose a PDF, JPG or PNG file.';
  if (file.size > LIMITS.MAX_FILE_MB * 1024 * 1024) return `File must be ${LIMITS.MAX_FILE_MB} MB or smaller.`;
  return '';
}

// ---------- Small helpers ----------

export const todayString = (): string => new Date().toLocaleDateString('en-CA'); // "YYYY-MM-DD" in local time

// Latest deadline allowed: today + MAX_DEADLINE_DAYS, as "YYYY-MM-DD".
// It lives here (not inside a component), so React's "pure render" lint rule is happy.
export const maxDeadlineString = (): string => {
  const date = new Date();
  date.setDate(date.getDate() + LIMITS.MAX_DEADLINE_DAYS);
  return date.toLocaleDateString('en-CA');
};

export const countWords = (text: string): number => text.trim().split(/\s+/).filter(Boolean).length;

export const toAmount = (value: string): number => (value.trim() === '' ? 0 : Number(value));

// Kept here for the form files; the helper itself lives in utils/format.ts (one copy for the whole app)
export { formatRupees };

const isIndianMobile = (phone: string): boolean => {
  let digits = phone.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  return /^[6-9]\d{9}$/.test(digits);
};

const required = (errors: FormErrors, values: MedicalFormValues, fields: FieldName[]) => {
  for (const field of fields) {
    if (String(values[field]).trim() === '') errors[field] = 'This field is required.';
  }
};

// ---------- Checks for each step ----------

export function validatePersonalStep(v: MedicalFormValues, today = todayString()): FormErrors {
  const errors: FormErrors = {};
  required(errors, v, [
    'patientName', 'dateOfBirth', 'gender', 'phone', 'email', 'address', 'city', 'state', 'pincode',
    'medicalCondition', 'diagnosisDate', 'treatmentType', 'hospitalId', 'medicalDescription',
  ]);

  if (v.phone && !isIndianMobile(v.phone)) errors.phone = 'Enter a valid 10-digit mobile number.';
  if (v.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) errors.email = 'Enter a valid email address.';
  if (v.pincode && !/^[1-9]\d{5}$/.test(v.pincode.trim())) errors.pincode = 'Pincode must be 6 digits.';

  // "YYYY-MM-DD" strings can be compared directly
  if (v.dateOfBirth && v.dateOfBirth > today) errors.dateOfBirth = 'Date of birth cannot be in the future.';
  if (v.diagnosisDate && v.diagnosisDate > today) errors.diagnosisDate = 'Diagnosis date cannot be in the future.';
  if (v.dateOfBirth && v.diagnosisDate && v.diagnosisDate < v.dateOfBirth) {
    errors.diagnosisDate = 'Diagnosis date cannot be before the date of birth.';
  }
  if (v.treatmentDate && v.diagnosisDate && v.treatmentDate < v.diagnosisDate) {
    errors.treatmentDate = 'Treatment date cannot be before the diagnosis date.';
  }

  const description = v.medicalDescription.trim();
  if (description && (description.length < LIMITS.DESCRIPTION_MIN || description.length > LIMITS.DESCRIPTION_MAX)) {
    errors.medicalDescription = `Please write ${LIMITS.DESCRIPTION_MIN}-${LIMITS.DESCRIPTION_MAX} characters.`;
  }
  return errors;
}

// The most a patient may ask for: cost minus insurance minus family help
export const amountStillNeeded = (v: MedicalFormValues): number =>
  toAmount(v.estimatedTreatmentCost) - toAmount(v.insuranceCoverage) - toAmount(v.familyContribution);

export function validateFinancialStep(v: MedicalFormValues, files: MedicalFiles): FormErrors {
  const errors: FormErrors = {};
  const cost = toAmount(v.estimatedTreatmentCost);
  const insurance = toAmount(v.insuranceCoverage);
  const family = toAmount(v.familyContribution);
  const goal = toAmount(v.fundraisingGoal);

  if (!(cost > 0)) errors.estimatedTreatmentCost = 'Enter the estimated treatment cost.';
  if (!(insurance >= 0)) errors.insuranceCoverage = 'Enter a valid amount.';
  if (!(family >= 0)) errors.familyContribution = 'Enter a valid amount.';
  if (cost > 0 && insurance + family >= cost) {
    errors.familyContribution = 'Insurance + family contribution must be less than the treatment cost.';
  }
  if (!(goal > 0)) errors.fundraisingGoal = 'Enter your fundraising goal.';
  else if (cost > 0 && goal > amountStillNeeded(v)) {
    errors.fundraisingGoal = `Cannot be more than the amount still needed (${formatRupees(amountStillNeeded(v))}).`;
  }

  for (const doc of DOCUMENTS) {
    if (doc.required && !files[doc.field]) errors[doc.field] = `${doc.label} is required.`;
  }
  return errors;
}

export function validateReviewStep(v: MedicalFormValues): FormErrors {
  const errors: FormErrors = {};
  const title = v.campaignTitle.trim();
  if (title.length < LIMITS.TITLE_MIN || title.length > LIMITS.TITLE_MAX) {
    errors.campaignTitle = `Title must be ${LIMITS.TITLE_MIN}-${LIMITS.TITLE_MAX} characters.`;
  }
  const words = countWords(v.campaignStory);
  if (words < LIMITS.STORY_MIN_WORDS) errors.campaignStory = `Please write at least ${LIMITS.STORY_MIN_WORDS} words (now ${words}).`;
  if (words > LIMITS.STORY_MAX_WORDS) errors.campaignStory = `Please keep it under ${LIMITS.STORY_MAX_WORDS} words.`;

  // optional deadline
  if (v.deadline) {
    if (v.deadline < todayString()) errors.deadline = 'Deadline cannot be in the past.';
    else if (v.deadline > maxDeadlineString()) errors.deadline = `At most ${LIMITS.MAX_DEADLINE_DAYS} days from today.`;
  }

  if (!v.declarationAccepted) errors.declarationAccepted = 'Please confirm the declaration.';
  return errors;
}

// ---------- Submit ----------

export function buildFormData(v: MedicalFormValues, files: MedicalFiles): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(v)) {
    const text = typeof value === 'boolean' ? String(value) : value.trim();
    if (text !== '') data.append(key, text); // an empty deadline is simply not sent
  }
  for (const doc of DOCUMENTS) {
    const file = files[doc.field];
    if (file) data.append(doc.field, file);
  }
  return data;
}