import { RequestHandler } from 'express';
import { ITokenService } from '../interfaces/ports';
import { HttpStatus } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import AppError from '../errors/app.error';

export const createAuthMiddleware = (tokens: ITokenService): RequestHandler => (req, _res, next) => {
  const header = req.headers.authorization;
  const token = header?.startsWith('Bearer ') ? header.slice(7) : undefined;
  if (!token) return next(new AppError(MESSAGES.AUTH.TOKEN_MISSING, HttpStatus.UNAUTHORIZED));

  try {
    req.user = tokens.verifyAccess(token);
    next();
  } catch {
    next(new AppError(MESSAGES.AUTH.TOKEN_INVALID, HttpStatus.UNAUTHORIZED));
  }
};