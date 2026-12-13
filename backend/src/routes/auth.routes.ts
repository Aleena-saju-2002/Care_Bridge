import { Router } from 'express';
import AuthController from '../controllers/auth.controller';
import { asyncHandler } from '../middleware/async-handler';
import { AUTH_ROUTES } from '../constants/api-routes';

// /api/auth
export default function createAuthRoutes(c: AuthController): Router {
  const router = Router();
  router.post(AUTH_ROUTES.LOGIN, asyncHandler(c.login));
  router.post(AUTH_ROUTES.GOOGLE, asyncHandler(c.google));
  router.post(AUTH_ROUTES.REFRESH, asyncHandler(c.refresh));
  router.post(AUTH_ROUTES.LOGOUT, asyncHandler(c.logout));
  router.post(AUTH_ROUTES.VERIFY_OTP, asyncHandler(c.verifyOtp));
  router.post(AUTH_ROUTES.RESEND_OTP, asyncHandler(c.resendOtp));
  router.post(AUTH_ROUTES.FORGOT_PASSWORD, asyncHandler(c.forgotPassword));
  router.post(AUTH_ROUTES.VERIFY_FORGOT_OTP, asyncHandler(c.verifyForgotOtp));
  router.post(AUTH_ROUTES.RESET_PASSWORD, asyncHandler(c.resetPassword));
  return router;
}