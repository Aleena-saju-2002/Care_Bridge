import api, { openPrivateFile } from "./api";
import { API_ENDPOINTS } from "../constants/apiEndpoints";
import type { DataResponse, MessageResponse, PagedResponse } from "../types/api";

const { ADMIN } = API_ENDPOINTS;

// ---------- Types ----------

export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: "user" | "admin" | "hospital";
  isBlocked: boolean;
  isVerified: boolean;
}

export type UsersResponse = PagedResponse<AdminUser>;

export interface UserStats {
  total: number;
  blocked: number;
  active: number;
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

export const getAdminUsers = async (page = 1, limit = 10, search = ""): Promise<UsersResponse> =>
  (await api.get<UsersResponse>(ADMIN.USERS, { params: { page, limit, search } })).data;

export const getAdminStats = async (): Promise<UserStats> =>
  (await api.get<DataResponse<UserStats>>(ADMIN.STATS)).data.data;

export const updateUserBlockStatus = async (userId: string, isBlocked: boolean): Promise<BlockResponse> =>
  (await api.patch<BlockResponse>(ADMIN.USER_BLOCK(userId), { isBlocked })).data;

// ---------- Hospitals ----------

export const getAdminHospitals = async (
  page = 1,
  limit = 10,
  search = "",
  status?: HospitalStatus
): Promise<PagedResponse<HospitalListItem>> =>
  (await api.get<PagedResponse<HospitalListItem>>(ADMIN.HOSPITALS, { params: { page, limit, search, status } })).data;

export const getHospitalStats = async (): Promise<HospitalStats> =>
  (await api.get<DataResponse<HospitalStats>>(ADMIN.HOSPITAL_STATS)).data.data;

export const getHospitalDetails = async (hospitalId: string): Promise<HospitalDetails> =>
  (await api.get<DataResponse<HospitalDetails>>(ADMIN.HOSPITAL(hospitalId))).data.data;

export const approveHospital = async (hospitalId: string): Promise<MessageResponse> =>
  (await api.patch<MessageResponse>(ADMIN.HOSPITAL_APPROVE(hospitalId))).data;

export const rejectHospital = async (hospitalId: string, rejectionReason: string): Promise<MessageResponse> =>
  (await api.patch<MessageResponse>(ADMIN.HOSPITAL_REJECT(hospitalId), { rejectionReason })).data;

export const setHospitalBlocked = async (hospitalId: string, isBlocked: boolean): Promise<MessageResponse> =>
  (await api.patch<MessageResponse>(ADMIN.HOSPITAL_BLOCK(hospitalId), { isBlocked })).data;

export const rerunHospitalVerification = async (hospitalId: string): Promise<MessageResponse> =>
  (await api.post<MessageResponse>(ADMIN.HOSPITAL_VERIFICATION_RERUN(hospitalId))).data;

export const applyVerificationSuggestion = async (
  hospitalId: string,
  field: CorrectableField
): Promise<MessageResponse> =>
  (await api.patch<MessageResponse>(ADMIN.HOSPITAL_VERIFICATION_APPLY(hospitalId), { field })).data;

// Private document: downloaded with the token, then shown in a new tab
export const openHospitalDocument = (hospitalId: string, field: string): Promise<void> =>
  openPrivateFile(ADMIN.HOSPITAL_DOCUMENT(hospitalId, field));