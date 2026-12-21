// Every backend URL the frontend calls, in one place.
// Paths are relative to VITE_API_URL (for example http://localhost:5000/api).
// Only files in src/services use this list (see services/api.ts for how a call is made).

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    GOOGLE: '/auth/google',
    REFRESH: '/auth/refresh',
    LOGOUT: '/auth/logout',
    VERIFY_OTP: '/auth/verify-otp',
    RESEND_OTP: '/auth/resend-otp',
    FORGOT_PASSWORD: '/auth/forgot-password',
    VERIFY_FORGOT_OTP: '/auth/verify-forgot-password-otp',
    RESET_PASSWORD: '/auth/reset-password',
  },
  USERS: {
    SIGNUP: '/users/signup',
  },
  HOSPITALS: {
    LIST: '/hospitals',
    OPTIONS: '/hospitals/options',
    REGISTER: '/hospitals/register',
    MY_STATUS: '/hospitals/me/status',
  },
   MEDICAL_REQUESTS: {
    CREATE: '/medical-requests',
    MINE: '/medical-requests/mine',
    ONE: (requestId: string) => `/medical-requests/${requestId}`,
    EDIT_CAMPAIGN: (requestId: string) => `/medical-requests/${requestId}/campaign`,
    UPDATES: (requestId: string) => `/medical-requests/${requestId}/updates`,
    UPDATE_ONE: (requestId: string, updateId: string) => `/medical-requests/${requestId}/updates/${updateId}`,
  },
  CAMPAIGNS: {
    LIST: '/campaigns',
    ONE: (campaignId: string) => `/campaigns/${campaignId}`,
    PHOTO: (campaignId: string) => `/campaigns/${campaignId}/photo`,
    UPDATES: (campaignId: string) => `/campaigns/${campaignId}/updates`,
    UPDATE_REACTION: (campaignId: string, updateId: string) => `/campaigns/${campaignId}/updates/${updateId}/reaction`,
    UPDATE_PHOTO: (campaignId: string, updateId: string, index: number) =>
      `/campaigns/${campaignId}/updates/${updateId}/photos/${index}`,
        EMERGENCY: '/campaigns/emergency',
  },
  ADMIN: {
    STATS: '/admin/stats',
    USERS: '/admin/users',
    USER_BLOCK: (userId: string) => `/admin/users/${userId}/block`,
    HOSPITALS: '/admin/hospitals',
    HOSPITAL_STATS: '/admin/hospitals/stats',
    HOSPITAL: (hospitalId: string) => `/admin/hospitals/${hospitalId}`,
    HOSPITAL_DOCUMENT: (hospitalId: string, field: string) => `/admin/hospitals/${hospitalId}/documents/${field}`,
    HOSPITAL_APPROVE: (hospitalId: string) => `/admin/hospitals/${hospitalId}/approve`,
    HOSPITAL_REJECT: (hospitalId: string) => `/admin/hospitals/${hospitalId}/reject`,
    HOSPITAL_BLOCK: (hospitalId: string) => `/admin/hospitals/${hospitalId}/block`,
    HOSPITAL_VERIFICATION_RERUN: (hospitalId: string) => `/admin/hospitals/${hospitalId}/verification/rerun`,
    HOSPITAL_VERIFICATION_APPLY: (hospitalId: string) => `/admin/hospitals/${hospitalId}/verification/apply`,
  },
  // Patient request review: same paths under two bases (hospital and admin)
  REVIEW_BASE: {
    HOSPITAL: '/hospital/medical-requests',
    ADMIN: '/admin/medical-requests',
  },
  REVIEW: {
    LIST: (base: string) => base,
    STATS: (base: string) => `${base}/stats`,
    ONE: (base: string, requestId: string) => `${base}/${requestId}`,
    DOCUMENT: (base: string, requestId: string, field: string) => `${base}/${requestId}/documents/${field}`,
    APPROVE: (base: string, requestId: string) => `${base}/${requestId}/approve`,
    REJECT: (base: string, requestId: string) => `${base}/${requestId}/reject`,
    AI_RERUN: (base: string, requestId: string) => `${base}/${requestId}/ai-verification/rerun`,
  },


   
} as const;