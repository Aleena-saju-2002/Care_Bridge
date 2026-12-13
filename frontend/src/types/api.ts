// The common response model. The backend sends every answer in this shape
// (backend/src/interfaces/common/response.interface.ts), so all services use these types.

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

// Every response: { success, message, data?, pagination? }
export interface ApiResponse<T = undefined> {
  success: boolean;
  message: string;
  data?: T;
  pagination?: Pagination;
}

// A response that always has data (lists, details)
export interface DataResponse<T> extends ApiResponse<T> {
  data: T;
}

// A list response: data + pagination
export interface PagedResponse<T> extends ApiResponse<T[]> {
  data: T[];
  pagination: Pagination;
}

// Actions that only return a message (approve, reject, block...)
export type MessageResponse = ApiResponse;