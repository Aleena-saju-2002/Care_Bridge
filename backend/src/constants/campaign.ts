// Emoji reactions donors can give to a patient update. The database stores the KEY;
// the frontend turns it into an emoji (frontend/src/constants/reactions.ts).
export const REACTIONS = ['love', 'like', 'pray', 'clap', 'sad'] as const;
export type ReactionType = (typeof REACTIONS)[number];
export type ReactionCounts = Record<ReactionType, number>;

export const emptyReactionCounts = (): ReactionCounts => ({ love: 0, like: 0, pray: 0, clap: 0, sad: 0 });

export const UPDATE_LIMITS = {
  MESSAGE_MIN: 5,
  MESSAGE_MAX: 1500,
  MAX_PHOTOS: 4,
} as const;

export const URGENCY_LEVELS = ['normal', 'urgent', 'critical'] as const;
export type UrgencyLevel = (typeof URGENCY_LEVELS)[number];

export const CAMPAIGN_SORTS = ['newest', 'ending', 'goal_high', 'goal_low'] as const;
export type CampaignSort = (typeof CAMPAIGN_SORTS)[number];