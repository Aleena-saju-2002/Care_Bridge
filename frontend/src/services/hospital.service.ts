import api from "./api";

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

export interface VerifiedHospitalsResponse {
  data: VerifiedHospital[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export const getVerifiedHospitals = async (page = 1, limit = 12, search = ""): Promise<VerifiedHospitalsResponse> =>
  (await api.get<VerifiedHospitalsResponse>("/hospitals", { params: { page, limit, search } })).data;

export const registerHospital = (formData: FormData) =>
  api.post("/hospitals/register", formData);

export const getHospitalStatus = async (): Promise<HospitalStatus> =>
  (await api.get("/hospitals/me/status")).data.data;