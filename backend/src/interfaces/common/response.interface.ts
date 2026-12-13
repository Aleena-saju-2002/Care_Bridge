// The ONE response shape every API endpoint returns.
//   success: true  -> { success, message, data?, pagination? }
//   success: false -> { success, message }
export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  pagination?: Pagination; // only on list endpoints
}