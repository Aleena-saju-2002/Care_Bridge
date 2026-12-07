import type { HospitalStatus } from '../services/admin.service';

// Badge colour for each hospital verification status
export const STATUS_BADGE: Record<HospitalStatus, string> = {
  pending: 'cb-badge--warning',
  approved: 'cb-badge--success',
  rejected: 'cb-badge--danger',
};

// Colour of the automatic-check score: green 80+, amber 50-79, red below 50
export const scoreBadge = (score: number): string => {
  if (score >= 80) return 'cb-badge--success';
  if (score >= 50) return 'cb-badge--warning';
  return 'cb-badge--danger';
};