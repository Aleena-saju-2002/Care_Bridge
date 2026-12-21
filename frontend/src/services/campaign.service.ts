import api from "./api";
import { API_ENDPOINTS } from "../constants/apiEndpoints";
import type { DataResponse, PagedResponse } from "../types/api";

const { CAMPAIGNS } = API_ENDPOINTS;

export type Urgency = "normal" | "urgent" | "critical";

// An approved patient, as every logged-in user sees it (no contact details or documents)
export interface Campaign {
  _id: string;
  campaignTitle: string;
  campaignStory: string;
  medicalCondition: string;
  treatmentType: string;
  diagnosisDate: string;
  treatmentDate?: string; // expected operation date
  urgency: Urgency;
  hospitalName: string;
  verifiedBy: "hospital" | "admin";
  hospitalReviewNote: string;
  verifiedAt?: string;
  fundraisingGoal: number;
  deadline?: string;
  raisedAmount: number;
  donorCount: number;
  hasPhoto: boolean;
}

export type CampaignPage = PagedResponse<Campaign>;

// Empty string = "no filter"
export interface CampaignFilters {
  search?: string;
  treatmentType?: string;
  hospitalId?: string;
  urgency?: string;
  sort?: string;
}

export const getCampaigns = async (page = 1, limit = 12, filters: CampaignFilters = {}): Promise<CampaignPage> =>
  (await api.get<CampaignPage>(CAMPAIGNS.LIST, { params: { page, limit, ...filters } })).data;

// Urgent and critical campaigns, critical first, then the nearest operation date
export const getEmergencyCampaigns = async (page = 1, limit = 9): Promise<CampaignPage> =>
  (await api.get<CampaignPage>(CAMPAIGNS.EMERGENCY, { params: { page, limit } })).data;

export const getCampaign = async (campaignId: string): Promise<Campaign> =>
  (await api.get<DataResponse<Campaign>>(CAMPAIGNS.ONE(campaignId))).data.data;

// The photo needs the login token, so it is downloaded as a file (an <img src> cannot send the token)
export const getCampaignPhoto = async (campaignId: string): Promise<Blob> =>
  (await api.get<Blob>(CAMPAIGNS.PHOTO(campaignId), { responseType: "blob" })).data;