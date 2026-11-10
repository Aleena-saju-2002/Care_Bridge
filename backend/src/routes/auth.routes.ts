import { Router } from 'express';
import AuthController from '../controllers/auth.controller';
import { asyncHandler } from '../middleware/async-handler';

export default function createAuthRoutes(c: AuthController): Router {
  const router = Router();
  router.post('/login', asyncHandler(c.login));
  router.post('/google', asyncHandler(c.google));
  router.post('/refresh', asyncHandler(c.refresh));
  router.post('/logout', asyncHandler(c.logout));
  router.post('/verify-otp', asyncHandler(c.verifyOtp));
  router.post('/resend-otp', asyncHandler(c.resendOtp));
  router.post('/forgot-password', asyncHandler(c.forgotPassword));
  router.post('/verify-forgot-password-otp', asyncHandler(c.verifyForgotOtp));
  router.post('/reset-password', asyncHandler(c.resetPassword));
  return router;
}