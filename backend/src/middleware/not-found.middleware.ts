import { RequestHandler } from 'express';
import { HttpStatus } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import logger from '../utils/logger';
import { errorResponse } from '../utils/response';

export const notFoundMiddleware: RequestHandler = (_req, res) => {
  res.status(HttpStatus.NOT_FOUND).json(errorResponse(MESSAGES.COMMON.NOT_FOUND));
};

export const requestLogger: RequestHandler = (req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    logger.info('request', { method: req.method, url: req.originalUrl, status: res.statusCode, ms: Date.now() - start });
  });
  next();
};