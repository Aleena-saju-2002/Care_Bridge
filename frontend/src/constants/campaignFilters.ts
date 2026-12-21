import type { Urgency } from '../services/campaign.service';

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'ending', label: 'Ending soon' },
  { value: 'goal_high', label: 'Goal: high to low' },
  { value: 'goal_low', label: 'Goal: low to high' },
] as const;

export const URGENCY_OPTIONS = [
  { value: 'normal', label: 'Normal' },
  { value: 'urgent', label: 'Urgent' },
  { value: 'critical', label: 'Critical' },
] as const;

export const URGENCY_LABEL: Record<Urgency, string> = {
  normal: 'Normal',
  urgent: 'Urgent',
  critical: 'Critical',
};

export const URGENCY_BADGE: Record<Urgency, string> = {
  normal: '',
  urgent: 'cb-badge--warning',
  critical: 'cb-badge--danger',
};

export interface FilterValues {
  treatmentType: string;
  hospitalId: string;
  urgency: string;
  sort: string;
}

export const DEFAULT_FILTERS: FilterValues = { treatmentType: '', hospitalId: '', urgency: '', sort: 'newest' };