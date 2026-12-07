import api from "./api";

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

export interface ReviewPage {
  data: ReviewListItem[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

interface ApiData<T> {
  message: string;
  data: T;
}
interface MessageResponse {
  message: string;
}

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
    (await api.get<ReviewPage>(base, { params: { page, limit, search, status } })).data,

  stats: async () => (await api.get<ApiData<ReviewStats>>(`${base}/stats`)).data.data,

  get: async (requestId) => (await api.get<ApiData<ReviewDetail>>(`${base}/${requestId}`)).data.data,

  approve: async (requestId, note = "") =>
    (await api.patch<MessageResponse>(`${base}/${requestId}/approve`, { note })).data,

  reject: async (requestId, reason) =>
    (await api.patch<MessageResponse>(`${base}/${requestId}/reject`, { reason })).data,

  /**
   * Documents are private, so they are downloaded through axios (which adds the token)
   * and shown in a new tab.
   */
  openDocument: async (requestId, field) => {
    const tab = window.open("", "_blank"); // open first: browsers block pop-ups opened after an await
    try {
      const response = await api.get<Blob>(`${base}/${requestId}/documents/${field}`, { responseType: "blob" });
      const url = URL.createObjectURL(response.data);
      if (tab) tab.location.href = url;
      else window.location.href = url;
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (error) {
      tab?.close();
      throw error;
    }
  },
});

// Hospital: only the requests sent to the logged-in hospital
export const hospitalReviewApi = createReviewApi("/hospital/medical-requests");
// Admin: every request from every hospital
export const adminReviewApi = createReviewApi("/admin/medical-requests");