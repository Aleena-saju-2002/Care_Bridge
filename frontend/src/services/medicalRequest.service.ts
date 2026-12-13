import api from "./api";
import { API_ENDPOINTS } from "../constants/apiEndpoints";
import type { DataResponse } from "../types/api";

const { HOSPITALS, MEDICAL_REQUESTS } = API_ENDPOINTS;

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
}

// Verified hospitals for the "Select hospital" dropdown
export const getHospitalOptions = async (): Promise<HospitalOption[]> =>
  (await api.get<DataResponse<HospitalOption[]>>(HOSPITALS.OPTIONS)).data.data;

// Text fields + files in one multipart request
export const submitMedicalRequest = async (formData: FormData): Promise<DataResponse<MedicalRequestSummary>> =>
  (await api.post<DataResponse<MedicalRequestSummary>>(MEDICAL_REQUESTS.CREATE, formData)).data;

export const getMyMedicalRequests = async (): Promise<MedicalRequestSummary[]> =>
  (await api.get<DataResponse<MedicalRequestSummary[]>>(MEDICAL_REQUESTS.MINE)).data.data;