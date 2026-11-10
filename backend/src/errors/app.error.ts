import { HttpStatus } from '../constants/enums';

export default class AppError extends Error {
  constructor(message: string, public readonly statusCode: HttpStatus = HttpStatus.BAD_REQUEST) {
    super(message);
    Object.setPrototypeOf(this, AppError.prototype);
  }
}