import api from "./api";
import { API_ENDPOINTS } from "../constants/apiEndpoints";
import type { DataResponse, PagedResponse } from "../types/api";

const { HOSPITALS } = API_ENDPOINTS;

// Hospital API calls for the hospital itself and for users. Admin calls are in admin.service.ts.

export interface HospitalStatus {
  hospital: {
    hospitalName?: string;
    representativeEmail?: string;
    city?: string;
    district?: string;
    phone?: string;
  };
  verificationStatus: "pending" | "approved" | "rejected";
  rejectionReason?: string;
  isEmailVerified: boolean;
  isBlocked: boolean;
}

// One verified hospital in the user's hospital list (basic public details only)
export interface VerifiedHospital {
  _id: string;
  hospitalName: string;
  yearEstablished: number;
  phone: string;
  website?: string;
  address: string;
  city: string;
  district: string;
  state: string;
  pincode: string;
}

export type VerifiedHospitalsResponse = PagedResponse<VerifiedHospital>;

export const getVerifiedHospitals = async (page = 1, limit = 12, search = ""): Promise<VerifiedHospitalsResponse> =>
  (await api.get<VerifiedHospitalsResponse>(HOSPITALS.LIST, { params: { page, limit, search } })).data;

// Text fields + document files in one multipart request
export const registerHospital = (formData: FormData) => api.post(HOSPITALS.REGISTER, formData);

export const getHospitalStatus = async (): Promise<HospitalStatus> =>
  (await api.get<DataResponse<HospitalStatus>>(HOSPITALS.MY_STATUS)).data.data;