import { injectable } from 'tsyringe';
import logger from '../utils/logger';
import { ILogger } from '../interfaces/ports';

// The ILogger port, done with winston. Swap this class to use another logging tool.
@injectable()
export default class WinstonLogger implements ILogger {
  debug(message: string, meta?: Record<string, unknown>): void {
    logger.debug(message, meta);
  }

  info(message: string, meta?: Record<string, unknown>): void {
    logger.info(message, meta);
  }

  http(message: string, meta?: Record<string, unknown>): void {
    logger.http(message, meta);
  }

  warn(message: string, meta?: Record<string, unknown>): void {
    logger.warn(message, meta);
  }

  error(message: string, meta?: Record<string, unknown>): void {
    logger.error(message, meta);
  }
}