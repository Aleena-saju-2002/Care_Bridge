import AppError from '../errors/app.error';
import { HttpStatus } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import { requireFields } from '../utils/validate';
import { URGENCY_LEVELS, UrgencyLevel } from '../constants/campaign';

const M = MESSAGES.MEDICAL_REQUEST;
const bad = (message: string) => new AppError(message, HttpStatus.BAD_REQUEST);

// ---------- Allowed options (the frontend shows the same lists) ----------
export const GENDERS = ['male', 'female', 'other'] as const;
export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as const;
export const TREATMENT_TYPES = [
  'surgery', 'chemotherapy', 'radiation', 'transplant', 'dialysis', 'medication', 'emergency', 'other',
] as const;

export const LIMITS = {
  DESCRIPTION_MIN: 30,
  DESCRIPTION_MAX: 2000,
  TITLE_MIN: 10,
  TITLE_MAX: 120,
  STORY_MIN_WORDS: 5,
  STORY_MAX_WORDS: 3000,
  MAX_AMOUNT: 100_000_000, // ₹10 crore
  MAX_DEADLINE_DAYS: 365,
} as const;

const REQUIRED_TEXT = [
  'hospitalId', 'patientName', 'dateOfBirth', 'gender', 'phone', 'email', 'address', 'city', 'state', 'pincode',
  'medicalCondition', 'diagnosisDate', 'treatmentType', 'medicalDescription',
  'estimatedTreatmentCost', 'fundraisingGoal', 'campaignTitle', 'campaignStory',
] as const;

const REQUIRED_DOCUMENTS: Record<string, string> = {
  medicalReport: 'Medical report',
  hospitalEstimate: 'Hospital cost estimate',
  idProof: 'Government ID proof',
  patientPhoto: 'Patient photograph',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// "+91 98765-43210" -> "9876543210"; returns '' if it is not an Indian mobile number
export const cleanIndianMobile = (phone: string): string => {
  let digits = phone.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  return /^[6-9]\d{9}$/.test(digits) ? digits : '';
};

const countWords = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

const parseDate = (value: string, label: string): Date => {
  const date = new Date(value);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(date.getTime())) throw bad(M.INVALID_DATE(label));
  return date;
};

const parseAmount = (value: string | undefined, label: string): number => {
  if (value === undefined || value.trim() === '') return 0;
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount < 0 || amount > LIMITS.MAX_AMOUNT) throw bad(M.INVALID_AMOUNT(label));
  return Math.round(amount * 100) / 100; // keep paise, drop anything smaller
};

// Fundraising deadline: not in the past, and at most MAX_DEADLINE_DAYS from today
export const parseDeadline = (value: string, today: Date = new Date()): Date => {
  const date = parseDate(value, 'deadline');
  if (value < today.toISOString().slice(0, 10)) throw bad(M.DEADLINE_PAST);
  if (date.getTime() > today.getTime() + LIMITS.MAX_DEADLINE_DAYS * 86_400_000) {
    throw bad(M.DEADLINE_TOO_FAR(LIMITS.MAX_DEADLINE_DAYS));
  }
  return date;
};

export interface CleanMedicalRequest {
  hospitalId: string;
  patientName: string;
  dateOfBirth: Date;
  gender: string;
  bloodGroup?: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  medicalCondition: string;
  diagnosisDate: Date;
  treatmentType: string;
  doctorName?: string;
  treatmentDate?: Date;
  medicalDescription: string;
  estimatedTreatmentCost: number;
  insuranceCoverage: number;
  familyContribution: number;
  fundraisingGoal: number;
  campaignTitle: string;
  campaignStory: string;
  deadline?: Date; // optional: last day donors can support the campaign
    urgency: UrgencyLevel;
}

// Checks every field and returns clean, typed values. Throws a 400 AppError with a clear message.
export function validateMedicalRequest(
  rawBody: Record<string, string>,
  files: Record<string, string>,
  today: Date = new Date(),
): CleanMedicalRequest {
  const body: Record<string, string> = {};
  for (const [key, value] of Object.entries(rawBody ?? {})) body[key] = String(value).trim();
  requireFields(body, REQUIRED_TEXT);

  // personal
  if (!(GENDERS as readonly string[]).includes(body.gender)) throw bad(M.INVALID_OPTION('gender'));
  if (body.bloodGroup && !(BLOOD_GROUPS as readonly string[]).includes(body.bloodGroup)) {
    throw bad(M.INVALID_OPTION('blood group'));
  }
  const phone = cleanIndianMobile(body.phone);
  if (!phone) throw bad(M.INVALID_PHONE);
  if (!EMAIL_REGEX.test(body.email)) throw bad(MESSAGES.VALIDATION.INVALID_EMAIL);
  if (!/^[1-9]\d{5}$/.test(body.pincode)) throw bad(M.INVALID_PINCODE);

  // dates ("YYYY-MM-DD" is read as midnight UTC; allow one extra day so "today" in India is never "future")
  const latestAllowed = new Date(today.getTime() + 24 * 60 * 60 * 1000);
  const dateOfBirth = parseDate(body.dateOfBirth, 'date of birth');
  if (dateOfBirth > latestAllowed) throw bad(M.FUTURE_DATE('Date of birth'));
  const diagnosisDate = parseDate(body.diagnosisDate, 'diagnosis date');
  if (diagnosisDate > latestAllowed) throw bad(M.FUTURE_DATE('Diagnosis date'));
  if (diagnosisDate < dateOfBirth) throw bad(M.DIAGNOSIS_BEFORE_BIRTH);
  let treatmentDate: Date | undefined;
  if (body.treatmentDate) {
    treatmentDate = parseDate(body.treatmentDate, 'treatment date');
    if (treatmentDate < diagnosisDate) throw bad(M.TREATMENT_BEFORE_DIAGNOSIS);
  }

  // medical
  if (!(TREATMENT_TYPES as readonly string[]).includes(body.treatmentType)) throw bad(M.INVALID_OPTION('treatment type'));
  if (body.medicalDescription.length < LIMITS.DESCRIPTION_MIN || body.medicalDescription.length > LIMITS.DESCRIPTION_MAX) {
    throw bad(M.DESCRIPTION_LENGTH(LIMITS.DESCRIPTION_MIN, LIMITS.DESCRIPTION_MAX));
  }
    const urgency = body.urgency || 'normal';
  if (!(URGENCY_LEVELS as readonly string[]).includes(urgency)) throw bad(M.INVALID_OPTION('urgency'));

  // money: the goal can be at most what is still needed after insurance and family help
  const estimatedTreatmentCost = parseAmount(body.estimatedTreatmentCost, 'Estimated treatment cost');
  const insuranceCoverage = parseAmount(body.insuranceCoverage, 'Insurance coverage');
  const familyContribution = parseAmount(body.familyContribution, 'Family contribution');
  const fundraisingGoal = parseAmount(body.fundraisingGoal, 'Fundraising goal');
  if (estimatedTreatmentCost <= 0) throw bad(M.COST_REQUIRED);
  if (insuranceCoverage + familyContribution >= estimatedTreatmentCost) throw bad(M.CONTRIBUTIONS_TOO_HIGH);
  if (fundraisingGoal <= 0) throw bad(M.GOAL_REQUIRED);
  const stillNeeded = estimatedTreatmentCost - insuranceCoverage - familyContribution;
  if (fundraisingGoal > stillNeeded) throw bad(M.GOAL_TOO_HIGH(stillNeeded.toLocaleString('en-IN')));

  // documents
  for (const [field, label] of Object.entries(REQUIRED_DOCUMENTS)) {
    if (!files[field]) throw bad(M.DOC_REQUIRED(label));
  }

  // campaign
  if (body.campaignTitle.length < LIMITS.TITLE_MIN || body.campaignTitle.length > LIMITS.TITLE_MAX) {
    throw bad(M.TITLE_LENGTH(LIMITS.TITLE_MIN, LIMITS.TITLE_MAX));
  }
  const words = countWords(body.campaignStory);
  if (words < LIMITS.STORY_MIN_WORDS) throw bad(M.STORY_TOO_SHORT(LIMITS.STORY_MIN_WORDS));
  if (words > LIMITS.STORY_MAX_WORDS) throw bad(M.STORY_TOO_LONG(LIMITS.STORY_MAX_WORDS));
  const deadline = body.deadline ? parseDeadline(body.deadline, today) : undefined; // body exists now
  if (body.declarationAccepted !== 'true') throw bad(M.DECLARATION_REQUIRED);

  return {
    hospitalId: body.hospitalId,
    patientName: body.patientName,
    dateOfBirth,
    gender: body.gender,
    bloodGroup: body.bloodGroup || undefined,
    phone,
    email: body.email.toLowerCase(),
    address: body.address,
    city: body.city,
    state: body.state,
    pincode: body.pincode,
    medicalCondition: body.medicalCondition,
    diagnosisDate,
    treatmentType: body.treatmentType,
    doctorName: body.doctorName || undefined,
    treatmentDate,
    medicalDescription: body.medicalDescription,
    estimatedTreatmentCost,
    insuranceCoverage,
    familyContribution,
    fundraisingGoal,
    campaignTitle: body.campaignTitle,
    campaignStory: body.campaignStory,
    deadline,
        urgency: urgency as UrgencyLevel,
  };
}