import { inject, injectable } from 'tsyringe';
import { TOKENS } from '../di/tokens';
import { Request, Response } from 'express';
import { IAuthService } from '../interfaces/services.interface';
import { HttpStatus } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import { config } from '../config/env';
import AppError from '../errors/app.error';
import { ResponseHandler } from '../utils/response';
import { requireFields } from '../utils/validate';
import { BASE_ROUTES } from '../constants/api-routes';

const REFRESH_COOKIE = 'refreshToken';
// Cookie settings come from .env (COOKIE_SECURE, COOKIE_SAME_SITE, REFRESH_TOKEN_TTL_SECONDS)
const refreshCookieOptions = {
  httpOnly: true,
  secure: config.cookie.secure,
  sameSite: config.cookie.sameSite,
  path: BASE_ROUTES.AUTH, // the cookie is only sent to /api/auth
  maxAge: config.jwt.refreshTtlSeconds * 1000,
};

interface Session {
  accessToken: string;
  refreshToken: string;
  user: Record<string, unknown>;
}

@injectable()
export default class AuthController {
  constructor(@inject(TOKENS.AuthService) private readonly _auth: IAuthService) {}

  private _sendSession = (res: Response, session: Session, message: string): void => {
    res.cookie(REFRESH_COOKIE, session.refreshToken, refreshCookieOptions);
    ResponseHandler.success(res, message, { accessToken: session.accessToken, user: session.user });
  };

  login = async (req: Request, res: Response): Promise<void> => {
    requireFields(req.body, ['email', 'password']);
    const session = await this._auth.login(String(req.body.email), String(req.body.password));
    this._sendSession(res, session, MESSAGES.AUTH.LOGIN_SUCCESS);
  };

  google = async (req: Request, res: Response): Promise<void> => {
    requireFields(req.body, ['idToken']);
    const session = await this._auth.googleLogin(String(req.body.idToken));
    this._sendSession(res, session, MESSAGES.AUTH.LOGIN_SUCCESS);
  };

  refresh = async (req: Request, res: Response): Promise<void> => {
    const token = req.cookies?.[REFRESH_COOKIE] as string | undefined;
    if (!token) throw new AppError(MESSAGES.AUTH.TOKEN_MISSING, HttpStatus.UNAUTHORIZED);
    const session = await this._auth.refresh(token);
    this._sendSession(res, session, MESSAGES.AUTH.LOGIN_SUCCESS);
  };

  logout = async (req: Request, res: Response): Promise<void> => {
    await this._auth.logout(req.cookies?.[REFRESH_COOKIE] as string | undefined);
    res.clearCookie(REFRESH_COOKIE, { ...refreshCookieOptions, maxAge: undefined });
    ResponseHandler.success(res, MESSAGES.AUTH.LOGOUT_SUCCESS);
  };

  verifyOtp = async (req: Request, res: Response): Promise<void> => {
    requireFields(req.body, ['email', 'otp']);
    await this._auth.verifyEmail(String(req.body.email), String(req.body.otp));
    ResponseHandler.success(res, MESSAGES.OTP.VERIFIED);
  };

  resendOtp = async (req: Request, res: Response): Promise<void> => {
    requireFields(req.body, ['email']);
    await this._auth.resendOtp(String(req.body.email));
    ResponseHandler.success(res, MESSAGES.OTP.SENT, { resendAfterSeconds: this._auth.resendAfterSeconds });
  };

  forgotPassword = async (req: Request, res: Response): Promise<void> => {
    requireFields(req.body, ['email']);
    await this._auth.forgotPassword(String(req.body.email));
    ResponseHandler.success(res, MESSAGES.AUTH.FORGOT_SENT);
  };

  verifyForgotOtp = async (req: Request, res: Response): Promise<void> => {
    requireFields(req.body, ['email', 'otp']);
    await this._auth.verifyForgotOtp(String(req.body.email), String(req.body.otp));
    ResponseHandler.success(res, MESSAGES.OTP.VERIFIED);
  };

  resetPassword = async (req: Request, res: Response): Promise<void> => {
    requireFields(req.body, ['email', 'newPassword']);
    await this._auth.resetPassword(String(req.body.email), String(req.body.newPassword));
    ResponseHandler.success(res, MESSAGES.AUTH.PASSWORD_RESET);
  };
}