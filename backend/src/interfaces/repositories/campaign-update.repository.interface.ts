import ICampaignUpdate from '../models/campaign-update.interface';
import IBaseRepository, { PaginatedResult } from './base.repository.interface';
import { ReactionCounts, ReactionType } from '../../constants/campaign';

export interface NewCampaignUpdate {
  campaignId: string;
  authorId: string;
  message: string;
  photos: string[];
}

// Reactions of one update, as one user sees them
export interface ReactionSummary {
  counts: ReactionCounts;
  mine: ReactionType | null;
}

// Updates and their reactions (two collections, one repository: reactions only exist for updates)
export default interface ICampaignUpdateRepository extends IBaseRepository<ICampaignUpdate> {
  createUpdate(data: NewCampaignUpdate): Promise<ICampaignUpdate>;
  findPageByCampaign(campaignId: string, page: number, limit: number): Promise<PaginatedResult<ICampaignUpdate>>;
  findByIdInCampaign(updateId: string, campaignId: string): Promise<ICampaignUpdate | null>;
  deleteWithReactions(updateId: string): Promise<void>;
  setReaction(updateId: string, userId: string, reaction: ReactionType | null): Promise<void>; // null = remove
  reactionSummary(updateIds: string[], userId: string): Promise<Map<string, ReactionSummary>>;
}