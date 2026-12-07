import { RequestHandler } from 'express';
import { ISessionManager, ITokenService } from '../interfaces/ports';
import { HttpStatus } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import AppError from '../errors/app.error';

// Checks the access token on every protected request:
// 1. it must be a valid, unexpired JWT
// 2. it must not belong to a session that was ended (logout, password reset, account blocked)
export const createAuthMiddleware =
  (tokens: ITokenService, sessions: ISessionManager): RequestHandler =>
  async (req, _res, next) => {
    const header = req.headers.authorization;
    const token = header?.startsWith('Bearer ') ? header.slice(7) : undefined;
    if (!token) return next(new AppError(MESSAGES.AUTH.TOKEN_MISSING, HttpStatus.UNAUTHORIZED));

    let payload;
    try {
      payload = tokens.verifyAccess(token);
    } catch {
      return next(new AppError(MESSAGES.AUTH.TOKEN_INVALID, HttpStatus.UNAUTHORIZED));
    }

    try {
      // older tokens have no issuedAtMs: fall back to the JWT "iat" (seconds)
      const issuedAtMs = payload.issuedAtMs ?? (payload.iat ?? 0) * 1000;
      if (await sessions.isTokenRevoked(payload.userId, issuedAtMs)) {
        return next(new AppError(MESSAGES.AUTH.SESSION_ENDED, HttpStatus.UNAUTHORIZED));
      }
    } catch (error) {
      return next(error); // Redis is down: fail safely (no access) instead of skipping the check
    }

    req.user = payload;
    next();
  };