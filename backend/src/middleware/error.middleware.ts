import { ErrorRequestHandler } from 'express';
import mongoose from 'mongoose';
import multer from 'multer';
import { HttpStatus } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import AppError from '../errors/app.error';
import logger from '../utils/logger';
import { errorResponse } from '../utils/response';

const errorMiddleware: ErrorRequestHandler = (error, req, res, _next) => {
  if (error instanceof AppError) {
    res.status(error.statusCode).json(errorResponse(error.message));
    return;
  }
  if (error instanceof multer.MulterError) {
    const message = error.code === 'LIMIT_FILE_SIZE' ? MESSAGES.FILE.TOO_LARGE : error.message;
    res.status(HttpStatus.BAD_REQUEST).json(errorResponse(message));
    return;
  }
  if (typeof error === 'object' && error !== null && (error as { code?: number }).code === 11000) {
    res.status(HttpStatus.CONFLICT).json(errorResponse(MESSAGES.COMMON.DUPLICATE));
    return;
  }
  if (error instanceof mongoose.Error.ValidationError) {
    res.status(HttpStatus.BAD_REQUEST).json(errorResponse(Object.values(error.errors)[0]?.message ?? MESSAGES.COMMON.SERVER_ERROR));
    return;
  }
  // A wrong id in the URL (e.g. /users/abc/block) is the user's mistake, not a server error
  if (error instanceof mongoose.Error.CastError) {
    res.status(HttpStatus.BAD_REQUEST).json(errorResponse(MESSAGES.COMMON.INVALID_ID));
    return;
  }

  // Unknown error: log the details, show the user a safe message.
  logger.error('Unhandled error', { error, path: req.originalUrl });
  res.status(HttpStatus.INTERNAL_SERVER_ERROR).json(errorResponse(MESSAGES.COMMON.SERVER_ERROR));
};

export default errorMiddleware;