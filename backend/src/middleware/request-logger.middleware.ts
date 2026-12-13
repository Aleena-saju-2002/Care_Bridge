import { RequestHandler } from 'express';
import { ILogger } from '../interfaces/ports';

// Writes one "http" log line when each request finishes: method, url, status, time taken
export const createRequestLogger =
  (logger: ILogger): RequestHandler =>
  (req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
      logger.http(`${req.method} ${req.originalUrl}`, { status: res.statusCode, ms: Date.now() - start });
    });
    next();
  };