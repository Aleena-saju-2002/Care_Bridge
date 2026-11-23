import type { HospitalStatus } from '../services/admin.service';

// Badge colour for each hospital verification status
export const STATUS_BADGE: Record<HospitalStatus, string> = {
  pending: 'cb-badge--warning',
  approved: 'cb-badge--success',
  rejected: 'cb-badge--danger',
};