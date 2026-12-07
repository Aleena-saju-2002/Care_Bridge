import { Schema, model } from 'mongoose';
import IMedicalRequest from '../interfaces/models/medical-request.interface';
import { MedicalRequestStatus } from '../constants/enums';

const reviewSchema = new Schema(
  {
    decision: { type: String, enum: ['approved', 'rejected'], required: true },
    note: { type: String, default: '' },
    reviewedBy: { type: Schema.Types.ObjectId, required: true },
    reviewedAt: { type: Date, required: true },
  },
  { _id: false },
);


const medicalRequestSchema = new Schema<IMedicalRequest>(
  {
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
  },
  { timestamps: true },
);

const MedicalRequestModel = model<IMedicalRequest>('MedicalRequest', medicalRequestSchema);

export default MedicalRequestModel;