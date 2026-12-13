import { ErrorRequestHandler } from 'express';
import mongoose from 'mongoose';
import multer from 'multer';
import { HttpStatus } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import AppError from '../errors/app.error';
import { ILogger } from '../interfaces/ports';
import { ResponseHandler } from '../utils/response';

// Turns every thrown error into the common { success: false, message } response.
// The logger comes from the DI container (app.ts passes it in).
export const createErrorMiddleware =
  (logger: ILogger): ErrorRequestHandler =>
  (error, req, res, _next) => {
    if (error instanceof AppError) {
      ResponseHandler.error(res, error.statusCode, error.message);
      return;
    }
    if (error instanceof multer.MulterError) {
      const message = error.code === 'LIMIT_FILE_SIZE' ? MESSAGES.FILE.TOO_LARGE : error.message;
      ResponseHandler.error(res, HttpStatus.BAD_REQUEST, message);
      return;
    }
    if (typeof error === 'object' && error !== null && (error as { code?: number }).code === 11000) {
      ResponseHandler.error(res, HttpStatus.CONFLICT, MESSAGES.COMMON.DUPLICATE);
      return;
    }
    if (error instanceof mongoose.Error.ValidationError) {
      const message = Object.values(error.errors)[0]?.message ?? MESSAGES.COMMON.SERVER_ERROR;
      ResponseHandler.error(res, HttpStatus.BAD_REQUEST, message);
      return;
    }
    // A wrong id in the URL (e.g. /users/abc/block) is the user's mistake, not a server error
    if (error instanceof mongoose.Error.CastError) {
      ResponseHandler.error(res, HttpStatus.BAD_REQUEST, MESSAGES.COMMON.INVALID_ID);
      return;
    }

    // Unknown error: log the details, show the user a safe message.
    logger.error('Unhandled error', { error, path: req.originalUrl });
    ResponseHandler.error(res, HttpStatus.INTERNAL_SERVER_ERROR, MESSAGES.COMMON.SERVER_ERROR);
  };