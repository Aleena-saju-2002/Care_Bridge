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
  ADMIN_HOME: '/admin',
  HOSPITAL_HOME: '/hospital',
} as const;

export const homeForRole = (role: string): string => {
  if (role === 'admin') return ROUTES.ADMIN_HOME;
  if (role === 'hospital') return ROUTES.HOSPITAL_HOME;
  return ROUTES.USER_HOME;
};