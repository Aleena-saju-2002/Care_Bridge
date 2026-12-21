export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  SIGNUP: '/signup',
  SIGNUP_USER: '/signup/user',
  SIGNUP_HOSPITAL: '/signup/hospital',
  VERIFY_OTP: '/verify-otp',
  FORGOT_PASSWORD: '/forgot-password',
  VERIFY_FORGOT_OTP: '/verify-forgot-password-otp',
  RESET_PASSWORD: '/reset-password',
  USER_HOME: '/user',
  USER_HOSPITALS: '/user/hospitals',
  USER_MEDICAL: '/user/medical-assistance',
  USER_MEDICAL_APPLY: '/user/medical-assistance/apply',
  USER_MEDICAL_REQUESTS: '/user/medical-requests',
  USER_CAMPAIGNS: '/user/patients',
  USER_CAMPAIGN_DETAILS: '/user/patients/:campaignId',
  ADMIN_HOME: '/admin',
  ADMIN_HOSPITALS: '/admin/hospitals',
  ADMIN_HOSPITAL_DETAILS: '/admin/hospitals/:hospitalId',
  ADMIN_MEDICAL_REQUESTS: '/admin/patients',
  ADMIN_MEDICAL_REQUEST_DETAILS: '/admin/patients/:requestId',
  HOSPITAL_HOME: '/hospital',
  HOSPITAL_MEDICAL_REQUESTS: '/hospital/medical-requests',
  HOSPITAL_MEDICAL_REQUEST_DETAILS: '/hospital/medical-requests/:requestId',
    USER_CAMPAIGN_MANAGE: '/user/medical-requests/:requestId/manage',
      USER_CAMPAIGN_UPDATES: '/user/patients/:campaignId/updates',
        USER_EMERGENCY: '/user/emergency',

} as const;

export const homeForRole = (role: string): string => {
  if (role === 'admin') return ROUTES.ADMIN_HOME;
  if (role === 'hospital') return ROUTES.HOSPITAL_HOME;
  return ROUTES.USER_HOME;
};

// /admin/hospitals/:hospitalId -> /admin/hospitals/123
export const adminHospitalDetailsPath = (hospitalId: string): string =>
  ROUTES.ADMIN_HOSPITAL_DETAILS.replace(':hospitalId', encodeURIComponent(hospitalId));

export const hospitalMedicalRequestPath = (requestId: string): string =>
  ROUTES.HOSPITAL_MEDICAL_REQUEST_DETAILS.replace(':requestId', encodeURIComponent(requestId));

export const adminMedicalRequestPath = (requestId: string): string =>
  ROUTES.ADMIN_MEDICAL_REQUEST_DETAILS.replace(':requestId', encodeURIComponent(requestId));

export const campaignPath = (campaignId: string): string =>
  ROUTES.USER_CAMPAIGN_DETAILS.replace(':campaignId', encodeURIComponent(campaignId));
export const manageCampaignPath = (requestId: string): string =>
  ROUTES.USER_CAMPAIGN_MANAGE.replace(':requestId', encodeURIComponent(requestId));

export const campaignUpdatesPath = (campaignId: string): string =>
  ROUTES.USER_CAMPAIGN_UPDATES.replace(':campaignId', encodeURIComponent(campaignId));