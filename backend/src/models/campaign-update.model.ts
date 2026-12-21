import { Schema, model } from 'mongoose';
import ICampaignUpdate, { ICampaignReaction } from '../interfaces/models/campaign-update.interface';
import { REACTIONS } from '../constants/campaign';

const campaignUpdateSchema = new Schema<ICampaignUpdate>(
  {
    campaignId: { type: Schema.Types.ObjectId, ref: 'MedicalRequest', required: true },
    authorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    message: { type: String, required: true, trim: true },
    photos: { type: [String], default: [] },
  },
  { timestamps: true },
);
campaignUpdateSchema.index({ campaignId: 1, createdAt: -1 }); // newest first, per campaign

const reactionSchema = new Schema<ICampaignReaction>(
  {
    updateId: { type: Schema.Types.ObjectId, ref: 'CampaignUpdate', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    reaction: { type: String, enum: REACTIONS, required: true },
  },
  { timestamps: true },
);
// One reaction per user per update: the database itself blocks duplicates
reactionSchema.index({ updateId: 1, userId: 1 }, { unique: true });

export const CampaignUpdateModel = model<ICampaignUpdate>('CampaignUpdate', campaignUpdateSchema);
export const CampaignReactionModel = model<ICampaignReaction>('CampaignReaction', reactionSchema);