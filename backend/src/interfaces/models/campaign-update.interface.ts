import { Document, Types } from 'mongoose';
import { ReactionType } from '../../constants/campaign';

// One post by the patient on their approved campaign (text + up to 4 photos)
export default interface ICampaignUpdate extends Document {
  campaignId: Types.ObjectId; // = the medical request id
  authorId: Types.ObjectId; // the patient
  message: string;
  photos: string[]; // stored file names in private-uploads/campaign-updates
  createdAt: Date;
  updatedAt: Date;
}

// One reaction of one user on one update (a user has at most one per update)
export interface ICampaignReaction extends Document {
  updateId: Types.ObjectId;
  userId: Types.ObjectId;
  reaction: ReactionType;
  createdAt: Date;
  updatedAt: Date;
}