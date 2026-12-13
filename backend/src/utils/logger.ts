import winston from 'winston';
import { config } from '../config/env';

// The one winston instance. Code in services never imports this file: it gets an
// ILogger from the DI container (infrastructure/winston-logger.ts wraps this).
//
// Levels (most to least important): error > warn > info > http > debug
//   production  -> info and above
//   development -> everything (debug), or set LOG_LEVEL in .env
const level = process.env.LOG_LEVEL ?? (config.isProduction ? 'info' : 'debug');

// An Error object prints as {} in JSON, so turn errors inside meta into { name, message, stack }
const serializeErrors = winston.format((info) => {
  for (const [key, value] of Object.entries(info)) {
    if (value instanceof Error) info[key] = { name: value.name, message: value.message, stack: value.stack };
  }
  return info;
});

const fileFormat = winston.format.combine(
  serializeErrors(),
  winston.format.timestamp(),
  winston.format.errors({ stack: true }), // keep the stack trace of Error objects
  winston.format.json(),
);

// Easy to read in the terminal while developing; JSON in production (for log tools)
const consoleFormat = config.isProduction
  ? fileFormat
  : winston.format.combine(
      serializeErrors(),
      winston.format.colorize(),
      winston.format.timestamp({ format: 'HH:mm:ss' }),
      winston.format.errors({ stack: true }),
      winston.format.printf(({ timestamp, level: lvl, message, stack, ...meta }) => {
        const extra = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
        return `${timestamp} ${lvl}: ${message}${extra}${stack ? `\n${stack}` : ''}`;
      }),
    );

const FIVE_MB = 5 * 1024 * 1024;

const logger = winston.createLogger({
  level,
  transports: [
    new winston.transports.Console({ format: consoleFormat }),
    // files rotate at 5 MB, the last 5 files are kept
    new winston.transports.File({ filename: 'logs/error.log', level: 'error', format: fileFormat, maxsize: FIVE_MB, maxFiles: 5 }),
    new winston.transports.File({ filename: 'logs/combined.log', format: fileFormat, maxsize: FIVE_MB, maxFiles: 5 }),
  ],
});

export default logger;