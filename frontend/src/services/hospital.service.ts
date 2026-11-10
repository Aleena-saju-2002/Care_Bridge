import api from "./api";
import type { AuthUser } from "../types/auth";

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

// admin
export const listHospitals = async (): Promise<AuthUser[]> =>
  (await api.get("/hospitals/admin/list")).data.data;

export const approveHospital = (id: string) =>
  api.patch(`/hospitals/admin/${id}/approve`);

export const rejectHospital = (id: string, rejectionReason: string) =>
  api.patch(`/hospitals/admin/${id}/reject`, { rejectionReason });