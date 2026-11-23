import api from "./api";

// Calls made by the hospital itself. Admin calls about hospitals are in admin.service.ts.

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

export const registerHospital = (formData: FormData) =>
  api.post("/hospitals/register", formData);

export const getHospitalStatus = async (): Promise<HospitalStatus> =>
  (await api.get("/hospitals/me/status")).data.data;