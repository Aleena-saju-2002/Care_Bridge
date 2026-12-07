import api from "./api";

// An approved patient, as every logged-in user sees it (no contact details or documents)
export interface Campaign {
  _id: string;
  campaignTitle: string;
  campaignStory: string;
  medicalCondition: string;
  treatmentType: string;
  diagnosisDate: string;
  hospitalName: string;
  verifiedBy: "hospital" | "admin";
  hospitalReviewNote: string;
  verifiedAt?: string;
  fundraisingGoal: number;
  hasPhoto: boolean;
}

export interface CampaignPage {
  data: Campaign[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export const getCampaigns = async (page = 1, limit = 12, search = ""): Promise<CampaignPage> =>
  (await api.get<CampaignPage>("/campaigns", { params: { page, limit, search } })).data;

export const getCampaign = async (campaignId: string): Promise<Campaign> =>
  (await api.get<{ data: Campaign }>(`/campaigns/${campaignId}`)).data.data;

// The photo needs the login token, so it is downloaded as a file (an <img src> cannot send the token)
export const getCampaignPhoto = async (campaignId: string): Promise<Blob> =>
  (await api.get<Blob>(`/campaigns/${campaignId}/photo`, { responseType: "blob" })).data;