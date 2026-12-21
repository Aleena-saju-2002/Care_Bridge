import { Schema, model } from 'mongoose';
import IMedicalRequest from '../interfaces/models/medical-request.interface';
import { MedicalRequestStatus } from '../constants/enums';
import { URGENCY_LEVELS } from '../constants/campaign';



const reviewSchema = new Schema(
  {
    decision: { type: String, enum: ['approved', 'rejected'], required: true },
    note: { type: String, default: '' },
    reviewedBy: { type: Schema.Types.ObjectId, required: true },
    reviewedAt: { type: Date, required: true },
  },
  { _id: false },
);

// AI document check report (see services/medical-document-verification.service.ts)
const aiVerificationSchema = new Schema(
  {
    status: { type: String, enum: ['running', 'completed', 'failed', 'disabled'], required: true },
    score: { type: Number, default: null },
    summary: { type: String, default: '' },
    flags: { type: [String], default: [] },
    checks: [
      {
        _id: false,
        key: String,
        label: String,
        claimed: String,
        found: String,
        verdict: { type: String, enum: ['match', 'partial', 'mismatch', 'not_found'] },
        explanation: String,
        sources: [{ _id: false, document: String, excerpt: String }],
      },
    ],
    documentsRead: [{ _id: false, field: String, label: String, characters: Number }],
    model: { type: String, default: '' },
    error: { type: String, default: '' },
    checkedAt: { type: Date, required: true },
  },
  { _id: false },
);


const medicalRequestSchema = new Schema<IMedicalRequest>(
  {
        urgency: { type: String, enum: URGENCY_LEVELS, default: 'normal', index: true },
    patientId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    hospitalId: { type: Schema.Types.ObjectId, ref: 'Hospital', required: true, index: true },
    hospitalName: { type: String, required: true, trim: true },

    patientName: { type: String, required: true, trim: true },
    dateOfBirth: { type: Date, required: true },
    gender: { type: String, required: true },
    bloodGroup: String,
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    address: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    pincode: { type: String, required: true, trim: true },

    medicalCondition: { type: String, required: true, trim: true },
    diagnosisDate: { type: Date, required: true },
    treatmentType: { type: String, required: true },
    doctorName: { type: String, trim: true },
    treatmentDate: Date,
    medicalDescription: { type: String, required: true, trim: true },

    estimatedTreatmentCost: { type: Number, required: true, min: 1 },
    insuranceCoverage: { type: Number, default: 0, min: 0 },
    familyContribution: { type: Number, default: 0, min: 0 },
    fundraisingGoal: { type: Number, required: true, min: 1 },

    medicalReport: { type: String, required: true },
    hospitalEstimate: { type: String, required: true },
    idProof: { type: String, required: true },
    patientPhoto: { type: String, required: true },
    doctorLetter: String,
    incomeCertificate: String,
    insuranceDocument: String,

    campaignTitle: { type: String, required: true, trim: true },
    campaignStory: { type: String, required: true, trim: true },
        deadline: Date,
    declarationAccepted: { type: Boolean, required: true },

    status: {
      type: String,
      enum: Object.values(MedicalRequestStatus),
      default: MedicalRequestStatus.PENDING,
      index: true,
    },
    
    hospitalReview: reviewSchema,
    adminReview: reviewSchema,
    rejectionReason: { type: String, default: '' },
    reviewedAt: Date,
    aiVerification: aiVerificationSchema,
  },
  { timestamps: true },
  
);

const MedicalRequestModel = model<IMedicalRequest>('MedicalRequest', medicalRequestSchema);

export default MedicalRequestModel;