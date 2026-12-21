import AppError from '../errors/app.error';
import { HttpStatus, MedicalRequestStatus } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import { REACTIONS, ReactionType, UPDATE_LIMITS } from '../constants/campaign';
import IMedicalRequest from '../interfaces/models/medical-request.interface';
import { CampaignChanges } from '../interfaces/repositories/medical-request.repository.interface';
import { LIMITS, parseDeadline } from './medical-request.validator';

const M = MESSAGES.MEDICAL_REQUEST;
const C = MESSAGES.CAMPAIGN;
const bad = (message: string) => new AppError(message, HttpStatus.BAD_REQUEST);
const countWords = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

// Only the fields that were sent are checked and changed.
export function validateCampaignEdit(body: Record<string, unknown>, request: IMedicalRequest, today: Date = new Date()): CampaignChanges {
  const changes: CampaignChanges = {};

  if (body.campaignTitle !== undefined) {
    const title = String(body.campaignTitle).trim();
    if (title.length < LIMITS.TITLE_MIN || title.length > LIMITS.TITLE_MAX) {
      throw bad(M.TITLE_LENGTH(LIMITS.TITLE_MIN, LIMITS.TITLE_MAX));
    }
    changes.campaignTitle = title;
  }

  if (body.campaignStory !== undefined) {
    const story = String(body.campaignStory).trim();
    const words = countWords(story);
    if (words < LIMITS.STORY_MIN_WORDS) throw bad(M.STORY_TOO_SHORT(LIMITS.STORY_MIN_WORDS));
    if (words > LIMITS.STORY_MAX_WORDS) throw bad(M.STORY_TOO_LONG(LIMITS.STORY_MAX_WORDS));
    changes.campaignStory = story;
  }

  if (body.fundraisingGoal !== undefined) {
    const goal = Math.round(Number(body.fundraisingGoal) * 100) / 100;
    if (!Number.isFinite(goal) || goal <= 0) throw bad(M.GOAL_REQUIRED);
    const stillNeeded = request.estimatedTreatmentCost - request.insuranceCoverage - request.familyContribution;
    if (goal > stillNeeded) throw bad(M.GOAL_TOO_HIGH(stillNeeded.toLocaleString('en-IN')));
    // The hospital verified the cost for THIS goal: after approval it can only go down
    if (request.status === MedicalRequestStatus.APPROVED && goal > request.fundraisingGoal) {
      throw bad(C.GOAL_CANNOT_INCREASE);
    }
    changes.fundraisingGoal = goal;
  }

  if (body.deadline !== undefined) {
    const value = String(body.deadline ?? '').trim();
    changes.deadline = value === '' ? null : parseDeadline(value, today); // '' = remove the deadline
  }

  if (Object.keys(changes).length === 0) throw bad(C.NOTHING_TO_UPDATE);
  return changes;
}

export const cleanUpdateMessage = (value: unknown): string => {
  const text = typeof value === 'string' ? value.trim() : '';
  if (text.length < UPDATE_LIMITS.MESSAGE_MIN || text.length > UPDATE_LIMITS.MESSAGE_MAX) {
    throw bad(MESSAGES.CAMPAIGN_UPDATE.MESSAGE_LENGTH(UPDATE_LIMITS.MESSAGE_MIN, UPDATE_LIMITS.MESSAGE_MAX));
  }
  return text;
};

// null / '' = "remove my reaction"
export const parseReaction = (value: unknown): ReactionType | null => {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value === 'string' && (REACTIONS as readonly string[]).includes(value)) return value as ReactionType;
  throw bad(MESSAGES.CAMPAIGN_UPDATE.INVALID_REACTION);
};