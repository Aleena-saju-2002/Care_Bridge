import { Request, Response } from 'express';
import AuthService from '../services/auth.service';
import { HttpStatus } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import { config } from '../config/env';
import AppError from '../errors/app.error';
import { successResponse } from '../utils/response';
import { requireFields } from '../utils/validate';

const REFRESH_COOKIE = 'refreshToken';
const refreshCookieOptions = {
  httpOnly: true,
  secure: config.isProduction,
  // Vercel and Render are different sites, so production needs 'none' (and secure)
  sameSite: config.isProduction ? ('none' as const) : ('lax' as const),
  path: '/api/auth',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

interface Session {
  accessToken: string;
  refreshToken: string;
  user: Record<string, unknown>;
}

export default class AuthController {
  constructor(private readonly auth: AuthService) {}

  private sendSession = (res: Response, session: Session, message: string): void => {
    res.cookie(REFRESH_COOKIE, session.refreshToken, refreshCookieOptions);
    res.status(HttpStatus.OK).json(successResponse(message, { accessToken: session.accessToken, user: session.user }));
  };

  login = async (req: Request, res: Response): Promise<void> => {
    requireFields(req.body, ['email', 'password']);
    const session = await this.auth.login(String(req.body.email), String(req.body.password));
    this.sendSession(res, session, MESSAGES.AUTH.LOGIN_SUCCESS);
  };

  google = async (req: Request, res: Response): Promise<void> => {
    requireFields(req.body, ['idToken']);
    const session = await this.auth.googleLogin(String(req.body.idToken));
    this.sendSession(res, session, MESSAGES.AUTH.LOGIN_SUCCESS);
  };

  refresh = async (req: Request, res: Response): Promise<void> => {
    const token = req.cookies?.[REFRESH_COOKIE] as string | undefined;
    if (!token) throw new AppError(MESSAGES.AUTH.TOKEN_MISSING, HttpStatus.UNAUTHORIZED);
    const session = await this.auth.refresh(token);
    this.sendSession(res, session, MESSAGES.AUTH.LOGIN_SUCCESS);
  };

  logout = async (req: Request, res: Response): Promise<void> => {
    await this.auth.logout(req.cookies?.[REFRESH_COOKIE] as string | undefined);
    res.clearCookie(REFRESH_COOKIE, { ...refreshCookieOptions, maxAge: undefined });
    res.status(HttpStatus.OK).json(successResponse(MESSAGES.AUTH.LOGOUT_SUCCESS));
  };

  verifyOtp = async (req: Request, res: Response): Promise<void> => {
    requireFields(req.body, ['email', 'otp']);
    await this.auth.verifyEmail(String(req.body.email), String(req.body.otp));
    res.status(HttpStatus.OK).json(successResponse(MESSAGES.OTP.VERIFIED));
  };

  resendOtp = async (req: Request, res: Response): Promise<void> => {
    requireFields(req.body, ['email']);
    await this.auth.resendOtp(String(req.body.email));
    res.status(HttpStatus.OK).json(successResponse(MESSAGES.OTP.SENT, { resendAfterSeconds: this.auth.resendAfterSeconds }));
  };

  forgotPassword = async (req: Request, res: Response): Promise<void> => {
    requireFields(req.body, ['email']);
    await this.auth.forgotPassword(String(req.body.email));
    res.status(HttpStatus.OK).json(successResponse(MESSAGES.AUTH.FORGOT_SENT));
  };

  verifyForgotOtp = async (req: Request, res: Response): Promise<void> => {
    requireFields(req.body, ['email', 'otp']);
    await this.auth.verifyForgotOtp(String(req.body.email), String(req.body.otp));
    res.status(HttpStatus.OK).json(successResponse(MESSAGES.OTP.VERIFIED));
  };

  resetPassword = async (req: Request, res: Response): Promise<void> => {
    requireFields(req.body, ['email', 'newPassword']);
    await this.auth.resetPassword(String(req.body.email), String(req.body.newPassword));
    res.status(HttpStatus.OK).json(successResponse(MESSAGES.AUTH.PASSWORD_RESET));
  };
}