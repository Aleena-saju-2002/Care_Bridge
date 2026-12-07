import api from "./api";

// ---------- Types ----------

export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: "user" | "admin" | "hospital";
  isBlocked: boolean;
  isVerified: boolean;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PagedResponse<T> {
  success: boolean;
  message: string;
  data: T[];
  pagination: Pagination;
}

export type UsersResponse = PagedResponse<AdminUser>;

export interface UserStats {
  total: number;
  blocked: number;
  active: number;
}

export interface MessageResponse {
  success: boolean;
  message: string;
}
export type BlockResponse = MessageResponse;

export type HospitalStatus = "pending" | "approved" | "rejected";

export interface HospitalListItem {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  status: HospitalStatus;
  isBlocked: boolean;
  isEmailVerified: boolean;
  createdAt: string;
  verificationScore: number | null; // null = not checked yet
}

export interface HospitalStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  blocked: number;
}

export interface HospitalDocuments {
  registrationCertificate?: string;
  license?: string;
  idProof?: string;
  addressProof?: string;
  bankProof?: string;
  nabhCertificate?: string;
  governmentCertificate?: string;
}

// ----- Automatic check of public data -----
export type CheckOutcome = "pass" | "warning" | "fail" | "error" | "skipped";
export type CorrectableField = "district" | "state" | "bankName";

export interface VerificationCheck {
  key: string;
  label: string;
  result: CheckOutcome;
  entered: string;
  found: string;
  message: string;
  suggestions: { field: CorrectableField; value: string }[];
}

export interface AutoVerification {
  status: "running" | "completed" | "failed";
  score: number | null;
  checks: VerificationCheck[];
  checkedAt: string;
}

export interface HospitalDetails {
  _id: string;
  hospitalName: string;
  registrationNumber: string;
  yearEstablished: number;
  website?: string;
  phone: string;
  address: string;
  city: string;
  district: string;
  state: string;
  pincode: string;
  representativeName: string;
  representativeDesignation: string;
  representativePhone: string;
  representativeEmail: string;
  bank: { accountHolderName: string; bankName: string; ifscCode: string; accountType: string };
  verificationStatus: HospitalStatus;
  rejectionReason?: string;
  isEmailVerified: boolean;
  isBlocked: boolean;
  verifiedAt?: string;
  createdAt: string;
  documents: HospitalDocuments;
  autoVerification: AutoVerification | null;
}

// ---------- Users ----------

export const getAdminUsers = async (page = 1, limit = 10, search = ""): Promise<UsersResponse> => {
  const response = await api.get<UsersResponse>("/admin/users", { params: { page, limit, search } });
  return response.data;
};

export const getAdminStats = async (): Promise<UserStats> => {
  const response = await api.get<{ success: boolean; message: string; data: UserStats }>("/admin/stats");
  return response.data.data;
};

export const updateUserBlockStatus = async (userId: string, isBlocked: boolean): Promise<BlockResponse> => {
  const response = await api.patch<BlockResponse>(`/admin/users/${userId}/block`, { isBlocked });
  return response.data;
};

// ---------- Hospitals ----------

export const getAdminHospitals = async (
  page = 1,
  limit = 10,
  search = "",
  status?: HospitalStatus
): Promise<PagedResponse<HospitalListItem>> => {
  const response = await api.get<PagedResponse<HospitalListItem>>("/admin/hospitals", {
    params: { page, limit, search, status },
  });
  return response.data;
};

export const getHospitalStats = async (): Promise<HospitalStats> => {
  const response = await api.get<{ data: HospitalStats }>("/admin/hospitals/stats");
  return response.data.data;
};

export const getHospitalDetails = async (hospitalId: string): Promise<HospitalDetails> => {
  const response = await api.get<{ data: HospitalDetails }>(`/admin/hospitals/${hospitalId}`);
  return response.data.data;
};

export const approveHospital = async (hospitalId: string): Promise<MessageResponse> =>
  (await api.patch<MessageResponse>(`/admin/hospitals/${hospitalId}/approve`)).data;

export const rejectHospital = async (hospitalId: string, rejectionReason: string): Promise<MessageResponse> =>
  (await api.patch<MessageResponse>(`/admin/hospitals/${hospitalId}/reject`, { rejectionReason })).data;

export const setHospitalBlocked = async (hospitalId: string, isBlocked: boolean): Promise<MessageResponse> =>
  (await api.patch<MessageResponse>(`/admin/hospitals/${hospitalId}/block`, { isBlocked })).data;

export const rerunHospitalVerification = async (hospitalId: string): Promise<MessageResponse> =>
  (await api.post<MessageResponse>(`/admin/hospitals/${hospitalId}/verification/rerun`)).data;

export const applyVerificationSuggestion = async (
  hospitalId: string,
  field: CorrectableField
): Promise<MessageResponse> =>
  (await api.patch<MessageResponse>(`/admin/hospitals/${hospitalId}/verification/apply`, { field })).data;

/**
 * Documents are private, so a normal <a href> cannot open them (it would not send the token).
 * We download the file through axios (the interceptor adds the token) and show it in a new tab.
 */
export const openHospitalDocument = async (hospitalId: string, field: string): Promise<void> => {
  const tab = window.open("", "_blank"); // open first: browsers block pop-ups opened after an await
  try {
    const response = await api.get<Blob>(`/admin/hospitals/${hospitalId}/documents/${field}`, {
      responseType: "blob",
    });
    const url = URL.createObjectURL(response.data);
    if (tab) tab.location.href = url;
    else window.location.href = url;
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  } catch (error) {
    tab?.close();
    throw error;
  }
};