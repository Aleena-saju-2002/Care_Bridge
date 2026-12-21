import ICampaignUpdate from '../interfaces/models/campaign-update.interface';
import { ReactionSummary } from '../interfaces/repositories/campaign-update.repository.interface';
import { emptyReactionCounts } from '../constants/campaign';

export default class CampaignUpdateMapper {
  // The stored photo file names are never sent; the browser asks for photo number 0, 1, 2...
  static toDTO(update: ICampaignUpdate, summary?: ReactionSummary) {
    return {
      _id: String(update._id),
      message: update.message,
      photoCount: update.photos.length,
      createdAt: update.createdAt,
      reactions: summary?.counts ?? emptyReactionCounts(),
      myReaction: summary?.mine ?? null,
    };
  }
}

export type CampaignUpdateDTO = ReturnType<typeof CampaignUpdateMapper.toDTO>;