import { Document, Types } from 'mongoose';
import { MedicalRequestStatus } from '../../constants/enums';
import { AiVerificationReport } from '../ai.interface';
import { UrgencyLevel } from '../../constants/campaign';

// The hospital's decision on a request
export interface IReviewDecision {
  decision: 'approved' | 'rejected';
  note?: string;
  reviewedBy: Types.ObjectId;
  reviewedAt: Date;
}

// A patient's request for medical fund support (filled in a 3-step form)
export default interface IMedicalRequest extends Document {
  patientId: Types.ObjectId;   // the logged-in user who submitted it
  hospitalId: Types.ObjectId;  // the verified hospital that will check it
  hospitalName: string;        // copy of the name at submit time (for lists)

  // Step 1: personal information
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

  // Step 1: medical information
  medicalCondition: string;
  diagnosisDate: Date;
  treatmentType: string;
  urgency: UrgencyLevel;       // normal | urgent | critical (used by the emergency page)
  doctorName?: string;
  treatmentDate?: Date;
  medicalDescription: string;

  // Step 2: financial information (in rupees)
  estimatedTreatmentCost: number;
  insuranceCoverage: number;
  familyContribution: number;
  fundraisingGoal: number;

  // Step 2: uploaded files (stored file names in private-uploads/medical-requests)
  medicalReport: string;
  hospitalEstimate: string;
  idProof: string;
  patientPhoto: string;
  doctorLetter?: string;
  incomeCertificate?: string;
  insuranceDocument?: string;

  // Step 3: campaign details
  campaignTitle: string;
  campaignStory: string;
  declarationAccepted: boolean;
  deadline?: Date;

  // Review by the selected hospital (its decision is final)
  status: MedicalRequestStatus;
  hospitalReview?: IReviewDecision; // decision of the patient's hospital
  adminReview?: IReviewDecision;    // decision of a CareBridge admin (can change the status later)
  rejectionReason?: string;
  reviewedAt?: Date;
  aiVerification?: AiVerificationReport;
  createdAt: Date;
  updatedAt: Date;
}