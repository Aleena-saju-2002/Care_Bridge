// Every API path in one place. app.ts uses BASE_ROUTES, each routes file uses its own group.
// The frontend has the same list in frontend/src/constants/apiEndpoints.ts.

export const BASE_ROUTES = {
  HEALTH: '/',
  AUTH: '/api/auth',
  USERS: '/api/users',
  HOSPITALS: '/api/hospitals',
  MEDICAL_REQUESTS: '/api/medical-requests',
  HOSPITAL_MEDICAL_REQUESTS: '/api/hospital/medical-requests',
  CAMPAIGNS: '/api/campaigns',
  ADMIN_MEDICAL_REQUESTS: '/api/admin/medical-requests',
  ADMIN: '/api/admin',
} as const;

export const AUTH_ROUTES = {
  LOGIN: '/login',
  GOOGLE: '/google',
  REFRESH: '/refresh',
  LOGOUT: '/logout',
  VERIFY_OTP: '/verify-otp',
  RESEND_OTP: '/resend-otp',
  FORGOT_PASSWORD: '/forgot-password',
  VERIFY_FORGOT_OTP: '/verify-forgot-password-otp',
  RESET_PASSWORD: '/reset-password',
} as const;

export const USER_ROUTES = {
  SIGNUP: '/signup',
} as const;

export const HOSPITAL_ROUTES = {
  LIST: '/',
  OPTIONS: '/options',
  REGISTER: '/register',
  MY_STATUS: '/me/status',
} as const;

export const MEDICAL_REQUEST_ROUTES = {
  CREATE: '/',
  MINE: '/mine',
  ONE: '/:requestId',
  EDIT_CAMPAIGN: '/:requestId/campaign',
  UPDATES: '/:requestId/updates',
  UPDATE_ONE: '/:requestId/updates/:updateId',
} as const;

// Used by both the hospital review routes and the admin "Patient management" routes
export const REVIEW_ROUTES = {
  LIST: '/',
  STATS: '/stats', // must be added before ONE ("/:requestId")
  ONE: '/:requestId',
  DOCUMENT: '/:requestId/documents/:field',
  APPROVE: '/:requestId/approve',
  REJECT: '/:requestId/reject',
    AI_RERUN: '/:requestId/ai-verification/rerun',

} as const;

export const CAMPAIGN_ROUTES = {
  LIST: '/',
  EMERGENCY: '/emergency', // must be before ONE ("/:campaignId"), or "emergency" is read as an id
  ONE: '/:campaignId',
  PHOTO: '/:campaignId/photo',
  UPDATES: '/:campaignId/updates',
  UPDATE_REACTION: '/:campaignId/updates/:updateId/reaction',
  UPDATE_PHOTO: '/:campaignId/updates/:updateId/photos/:index',
} as const;

export const ADMIN_ROUTES = {
  STATS: '/stats',
  USERS: '/users',
  USER_BLOCK: '/users/:userId/block',
  HOSPITALS: '/hospitals',
  HOSPITAL_STATS: '/hospitals/stats', // must be added before HOSPITAL ("/hospitals/:hospitalId")
  HOSPITAL: '/hospitals/:hospitalId',
  HOSPITAL_DOCUMENT: '/hospitals/:hospitalId/documents/:field',
  HOSPITAL_APPROVE: '/hospitals/:hospitalId/approve',
  HOSPITAL_REJECT: '/hospitals/:hospitalId/reject',
  HOSPITAL_BLOCK: '/hospitals/:hospitalId/block',
  HOSPITAL_VERIFICATION_RERUN: '/hospitals/:hospitalId/verification/rerun',
  HOSPITAL_VERIFICATION_APPLY: '/hospitals/:hospitalId/verification/apply',
} as const;