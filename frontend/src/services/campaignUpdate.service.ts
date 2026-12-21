import api from './api';
import { API_ENDPOINTS } from '../constants/apiEndpoints';
import type { DataResponse, MessageResponse, PagedResponse } from '../types/api';

const { CAMPAIGNS, MEDICAL_REQUESTS } = API_ENDPOINTS;

export type ReactionKey = 'love' | 'like' | 'pray' | 'clap' | 'sad';

export interface CampaignUpdate {
  _id: string;
  message: string;
  photoCount: number;
  createdAt: string;
  reactions: Record<ReactionKey, number>;
  myReaction: ReactionKey | null;
}

// ----- everyone (donors and the patient) -----
export const getCampaignUpdates = async (campaignId: string, page = 1, limit = 5): Promise<PagedResponse<CampaignUpdate>> =>
  (await api.get<PagedResponse<CampaignUpdate>>(CAMPAIGNS.UPDATES(campaignId), { params: { page, limit } })).data;

// reaction = null removes my reaction. The answer is the update with fresh counts.
export const reactToUpdate = async (campaignId: string, updateId: string, reaction: ReactionKey | null): Promise<CampaignUpdate> =>
  (await api.put<DataResponse<CampaignUpdate>>(CAMPAIGNS.UPDATE_REACTION(campaignId, updateId), { reaction })).data.data;

// Photos are private: downloaded with the token (an <img src> cannot send it)
export const getUpdatePhoto = async (campaignId: string, updateId: string, index: number): Promise<Blob> =>
  (await api.get<Blob>(CAMPAIGNS.UPDATE_PHOTO(campaignId, updateId, index), { responseType: 'blob' })).data;

// ----- the patient -----
export const postUpdate = async (requestId: string, message: string, photos: File[]): Promise<DataResponse<CampaignUpdate>> => {
  const form = new FormData();
  form.append('message', message.trim());
  photos.forEach((photo) => form.append('photos', photo));
  return (await api.post<DataResponse<CampaignUpdate>>(MEDICAL_REQUESTS.UPDATES(requestId), form)).data;
};

export const deleteUpdate = async (requestId: string, updateId: string): Promise<MessageResponse> =>
  (await api.delete<MessageResponse>(MEDICAL_REQUESTS.UPDATE_ONE(requestId, updateId))).data;