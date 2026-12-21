import { injectable } from 'tsyringe';
import { Types } from 'mongoose';
import { CampaignReactionModel, CampaignUpdateModel } from '../models/campaign-update.model';
import ICampaignUpdate from '../interfaces/models/campaign-update.interface';
import ICampaignUpdateRepository, {
  NewCampaignUpdate,
  ReactionSummary,
} from '../interfaces/repositories/campaign-update.repository.interface';
import { PaginatedResult } from '../interfaces/repositories/base.repository.interface';
import { ReactionType, emptyReactionCounts } from '../constants/campaign';
import BaseRepository from './base.repository';

@injectable()
export default class CampaignUpdateRepository extends BaseRepository<ICampaignUpdate> implements ICampaignUpdateRepository {
  constructor() {
    super(CampaignUpdateModel);
  }

  createUpdate(data: NewCampaignUpdate): Promise<ICampaignUpdate> {
    return this.create({
      ...data,
      campaignId: new Types.ObjectId(data.campaignId),
      authorId: new Types.ObjectId(data.authorId),
    });
  }

  async findPageByCampaign(campaignId: string, page: number, limit: number): Promise<PaginatedResult<ICampaignUpdate>> {
    if (!this.isValidId(campaignId)) {
      return { data: [], pagination: { total: 0, page, limit, totalPages: 1 } };
    }
    return this.paginate({ campaignId: new Types.ObjectId(campaignId) }, { page, limit, sort: { createdAt: -1 } });
  }

  // campaignId in the filter: an update can only be opened through ITS campaign
  findByIdInCampaign(updateId: string, campaignId: string): Promise<ICampaignUpdate | null> {
    if (!this.isValidId(updateId) || !this.isValidId(campaignId)) return Promise.resolve(null);
    return this.findOne({ _id: updateId, campaignId: new Types.ObjectId(campaignId) });
  }

  async deleteWithReactions(updateId: string): Promise<void> {
    if (!this.isValidId(updateId)) return;
    await this._model.deleteOne({ _id: updateId }).exec();
    await CampaignReactionModel.deleteMany({ updateId: new Types.ObjectId(updateId) }).exec();
  }

  // One reaction per user: choosing another emoji replaces the old one, null removes it
  async setReaction(updateId: string, userId: string, reaction: ReactionType | null): Promise<void> {
    const filter = { updateId: new Types.ObjectId(updateId), userId: new Types.ObjectId(userId) };
    if (reaction === null) {
      await CampaignReactionModel.deleteOne(filter).exec();
      return;
    }
    await CampaignReactionModel.updateOne(filter, { $set: { reaction } }, { upsert: true }).exec();
  }

  // Counts per emoji + the reaction of this user, for many updates in 2 queries (no N+1)
  async reactionSummary(updateIds: string[], userId: string): Promise<Map<string, ReactionSummary>> {
    const summaries = new Map<string, ReactionSummary>();
    const ids = updateIds.filter((id) => this.isValidId(id)).map((id) => new Types.ObjectId(id));
    ids.forEach((id) => summaries.set(String(id), { counts: emptyReactionCounts(), mine: null }));
    if (ids.length === 0) return summaries;

    const rows = await CampaignReactionModel.aggregate<{ _id: { updateId: Types.ObjectId; reaction: ReactionType }; count: number }>([
      { $match: { updateId: { $in: ids } } },
      { $group: { _id: { updateId: '$updateId', reaction: '$reaction' }, count: { $sum: 1 } } },
    ]);
    for (const row of rows) {
      const summary = summaries.get(String(row._id.updateId));
      if (summary) summary.counts[row._id.reaction] = row.count;
    }

    if (this.isValidId(userId)) {
      const mine = await CampaignReactionModel.find({ updateId: { $in: ids }, userId: new Types.ObjectId(userId) })
        .lean()
        .exec();
      for (const item of mine) {
        const summary = summaries.get(String(item.updateId));
        if (summary) summary.mine = item.reaction;
      }
    }
    return summaries;
  }
}