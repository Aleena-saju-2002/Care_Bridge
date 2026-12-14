// The common methods EVERY repository has. Each repository interface extends this one,
// and BaseRepository (repositories/base.repository.ts) writes them once for all.

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginatedResult<T> {
  data: T[];
  pagination: Pagination;
}

interface IBaseRepository<T> {
  create(data: Partial<T>): Promise<T>;
  findById(id: string): Promise<T | null>;
  findAll(): Promise<T[]>;
  updateById(id: string, changes: Partial<T>): Promise<T | null>;
  deleteById(id: string): Promise<boolean>; // false = nothing was deleted
  count(): Promise<number>;
}

export default IBaseRepository;