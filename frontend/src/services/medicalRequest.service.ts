import api from "./api";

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

interface ApiData<T> {
  success: boolean;
  message: string;
  data: T;
}

// Verified hospitals for the "Select hospital" dropdown
export const getHospitalOptions = async (): Promise<HospitalOption[]> =>
  (await api.get<ApiData<HospitalOption[]>>("/hospitals/options")).data.data;

// Text fields + files in one multipart request
export const submitMedicalRequest = async (formData: FormData): Promise<ApiData<MedicalRequestSummary>> =>
  (await api.post<ApiData<MedicalRequestSummary>>("/medical-requests", formData)).data;

export const getMyMedicalRequests = async (): Promise<MedicalRequestSummary[]> =>
  (await api.get<ApiData<MedicalRequestSummary[]>>("/medical-requests/mine")).data.data;