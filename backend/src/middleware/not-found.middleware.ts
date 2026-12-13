import { RequestHandler } from 'express';
import { HttpStatus } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import { ResponseHandler } from '../utils/response';

// Any URL that no route matched
export const notFoundMiddleware: RequestHandler = (_req, res) => {
  ResponseHandler.error(res, HttpStatus.NOT_FOUND, MESSAGES.COMMON.NOT_FOUND);
};