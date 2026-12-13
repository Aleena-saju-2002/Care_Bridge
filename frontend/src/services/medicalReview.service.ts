import api, { openPrivateFile } from "./api";
import { API_ENDPOINTS } from "../constants/apiEndpoints";
import type { DataResponse, MessageResponse, PagedResponse } from "../types/api";

const { REVIEW, REVIEW_BASE } = API_ENDPOINTS;

// API calls for reviewing patients' medical requests.
// The hospital and the admin use the same calls on different URLs (see the two objects at the bottom).

export type ReviewStatus = "pending" | "approved" | "rejected";

export interface ReviewListItem {
  _id: string;
  patientName: string;
  medicalCondition: string;
  treatmentType: string;
  hospitalName: string;
  fundraisingGoal: number;
  status: ReviewStatus;
  createdAt: string;
}

export interface ReviewDecision {
  decision: "approved" | "rejected";
  note?: string;
  reviewedAt: string;
}

export type MedicalDocuments = Record<
  "medicalReport" | "hospitalEstimate" | "idProof" | "patientPhoto" | "doctorLetter" | "incomeCertificate" | "insuranceDocument",
  boolean
>;

export interface ReviewDetail {
  _id: string;
  campaignTitle: string;
  campaignStory: string;
  patientName: string;
  patientAge: number;
  dateOfBirth: string;
  gender: string;
  bloodGroup?: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  hospitalName: string;
  medicalCondition: string;
  diagnosisDate: string;
  treatmentType: string;
  doctorName?: string;
  treatmentDate?: string;
  medicalDescription: string;
  estimatedTreatmentCost: number;
  insuranceCoverage: number;
  familyContribution: number;
  fundraisingGoal: number;
  status: ReviewStatus;
  rejectionReason?: string;
  hospitalReview: ReviewDecision | null;
  adminReview: ReviewDecision | null;
  documents: MedicalDocuments;
  createdAt: string;
}

export interface ReviewStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
}

export type ReviewPage = PagedResponse<ReviewListItem>;

// Everything a review screen needs. The hospital and the admin each get one (same shape, other URL).
export interface ReviewApi {
  list(page: number, limit: number, search: string, status?: ReviewStatus): Promise<ReviewPage>;
  stats(): Promise<ReviewStats>;
  get(requestId: string): Promise<ReviewDetail>;
  approve(requestId: string, note?: string): Promise<MessageResponse>;
  reject(requestId: string, reason: string): Promise<MessageResponse>;
  openDocument(requestId: string, field: string): Promise<void>;
}

const createReviewApi = (base: string): ReviewApi => ({
  list: async (page, limit, search, status) =>
    (await api.get<ReviewPage>(REVIEW.LIST(base), { params: { page, limit, search, status } })).data,

  stats: async () => (await api.get<DataResponse<ReviewStats>>(REVIEW.STATS(base))).data.data,

  get: async (requestId) => (await api.get<DataResponse<ReviewDetail>>(REVIEW.ONE(base, requestId))).data.data,

  approve: async (requestId, note = "") =>
    (await api.patch<MessageResponse>(REVIEW.APPROVE(base, requestId), { note })).data,

  reject: async (requestId, reason) =>
    (await api.patch<MessageResponse>(REVIEW.REJECT(base, requestId), { reason })).data,

  // Private document: downloaded with the token, then shown in a new tab
  openDocument: (requestId, field) => openPrivateFile(REVIEW.DOCUMENT(base, requestId, field)),
});

// Hospital: only the requests sent to the logged-in hospital
export const hospitalReviewApi = createReviewApi(REVIEW_BASE.HOSPITAL);
// Admin: every request from every hospital
export const adminReviewApi = createReviewApi(REVIEW_BASE.ADMIN);