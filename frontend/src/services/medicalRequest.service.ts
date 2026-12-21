import api from "./api";
import { API_ENDPOINTS } from "../constants/apiEndpoints";
import type { DataResponse } from "../types/api";

const { HOSPITALS, MEDICAL_REQUESTS } = API_ENDPOINTS; // unchanged

export type MedicalRequestStatus = "pending" | "approved" | "rejected";

export interface HospitalOption {
  _id: string;
  hospitalName: string;
  city: string;
  district: string;
}

export interface MedicalRequestSummary {
  _id: string;
  campaignTitle: string;
  patientName: string;
  medicalCondition: string;
  hospitalName: string;
  fundraisingGoal: number;
  status: MedicalRequestStatus;
  rejectionReason?: string;
  createdAt: string;
  reviewedAt?: string;
    deadline?: string;

}
export interface MyMedicalRequest extends MedicalRequestSummary {
    raisedAmount: number;
  donorCount: number;
  urgency: 'normal' | 'urgent' | 'critical';
  campaignStory: string;
  estimatedTreatmentCost: number;
  insuranceCoverage: number;
  familyContribution: number;
}

export interface CampaignChanges {
  campaignTitle?: string;
  campaignStory?: string;
  fundraisingGoal?: number;
  deadline?: string; // '' removes the deadline
}
// Verified hospitals for the "Select hospital" dropdown
export const getHospitalOptions = async (): Promise<HospitalOption[]> =>
  (await api.get<DataResponse<HospitalOption[]>>(HOSPITALS.OPTIONS)).data.data;

// Text fields + files in one multipart request
export const submitMedicalRequest = async (formData: FormData): Promise<DataResponse<MedicalRequestSummary>> =>
  (await api.post<DataResponse<MedicalRequestSummary>>(MEDICAL_REQUESTS.CREATE, formData)).data;

export const getMyMedicalRequests = async (): Promise<MedicalRequestSummary[]> =>
  (await api.get<DataResponse<MedicalRequestSummary[]>>(MEDICAL_REQUESTS.MINE)).data.data;


export const getMyMedicalRequest = async (requestId: string): Promise<MyMedicalRequest> =>
  (await api.get<DataResponse<MyMedicalRequest>>(MEDICAL_REQUESTS.ONE(requestId))).data.data;

export const editCampaign = async (requestId: string, changes: CampaignChanges): Promise<DataResponse<MyMedicalRequest>> =>
  (await api.patch<DataResponse<MyMedicalRequest>>(MEDICAL_REQUESTS.EDIT_CAMPAIGN(requestId), changes)).data;