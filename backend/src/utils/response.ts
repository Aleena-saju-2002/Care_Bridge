import { Response } from 'express';
import { HttpStatus } from '../constants/enums';
import { ApiResponse, Pagination } from '../interfaces/common/response.interface';

// Common response model: controllers and middleware send every answer through
// this class, so all endpoints return the same ApiResponse shape.
export class ResponseHandler {
  static success<T>(res: Response, message: string, data?: T, status: HttpStatus = HttpStatus.OK): void {
    const body: ApiResponse<T> = { success: true, message, data };
    res.status(status).json(body);
  }

  static created<T>(res: Response, message: string, data?: T): void {
    ResponseHandler.success(res, message, data, HttpStatus.CREATED);
  }

  static paginated<T>(res: Response, message: string, result: { data: T[]; pagination: Pagination }): void {
    const body: ApiResponse<T[]> = { success: true, message, data: result.data, pagination: result.pagination };
    res.status(HttpStatus.OK).json(body);
  }

  static error(res: Response, status: HttpStatus, message: string): void {
    const body: ApiResponse = { success: false, message };
    res.status(status).json(body);
  }
}