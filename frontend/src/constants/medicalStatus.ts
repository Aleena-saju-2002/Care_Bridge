import type { ReviewStatus } from '../services/medicalReview.service';

// Badge colour of each request status
export const REVIEW_STATUS_BADGE: Record<ReviewStatus, string> = {
  pending: 'cb-badge--warning',
  approved: 'cb-badge--success',
  rejected: 'cb-badge--danger',
};

// Status names as the hospital sees them
export const HOSPITAL_STATUS_LABEL: Record<ReviewStatus, string> = {
  pending: 'To review',
  approved: 'Approved',
  rejected: 'Rejected',
};

// Status names as the admin sees them
export const ADMIN_STATUS_LABEL: Record<ReviewStatus, string> = {
  pending: 'Hospital review pending',
  approved: 'Approved',
  rejected: 'Rejected',
};