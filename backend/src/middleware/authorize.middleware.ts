import { RequestHandler } from 'express';
import { HttpStatus, Role } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import AppError from '../errors/app.error';

const authorizeRoles = (...allowed: Role[]): RequestHandler => (req, _res, next) => {
  if (!req.user) return next(new AppError(MESSAGES.AUTH.TOKEN_MISSING, HttpStatus.UNAUTHORIZED));
  if (!allowed.includes(req.user.role)) {
    return next(new AppError(MESSAGES.AUTH.FORBIDDEN, HttpStatus.FORBIDDEN));
  }
  next();
};

export default authorizeRoles;