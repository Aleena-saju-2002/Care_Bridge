import api from "./api";
import { API_ENDPOINTS } from "../constants/apiEndpoints";
import type { DataResponse, PagedResponse } from "../types/api";

const { CAMPAIGNS } = API_ENDPOINTS;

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

export type CampaignPage = PagedResponse<Campaign>;

export const getCampaigns = async (page = 1, limit = 12, search = ""): Promise<CampaignPage> =>
  (await api.get<CampaignPage>(CAMPAIGNS.LIST, { params: { page, limit, search } })).data;

export const getCampaign = async (campaignId: string): Promise<Campaign> =>
  (await api.get<DataResponse<Campaign>>(CAMPAIGNS.ONE(campaignId))).data.data;

// The photo needs the login token, so it is downloaded as a file (an <img src> cannot send the token)
export const getCampaignPhoto = async (campaignId: string): Promise<Blob> =>
  (await api.get<Blob>(CAMPAIGNS.PHOTO(campaignId), { responseType: "blob" })).data;