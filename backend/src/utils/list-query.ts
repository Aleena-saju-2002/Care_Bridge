import { Request } from 'express';

// Reusable reader for list endpoints: ?page=2&limit=10&search=heart&status=pending
// Every list controller used to repeat this parsing; now they all call these helpers.

export interface ListQuery {
  page: number;
  limit: number;
  search?: string;
}

// page >= 1, limit between 1 and maxLimit, search trimmed (undefined when empty)
export function readListQuery(query: Request['query'], defaultLimit = 10, maxLimit = 50): ListQuery {
  const page = Math.max(Math.floor(Number(query.page)) || 1, 1);
  const limit = Math.min(Math.max(Math.floor(Number(query.limit)) || defaultLimit, 1), maxLimit);
  const search = typeof query.search === 'string' && query.search.trim() ? query.search.trim() : undefined;
  return { page, limit, search };
}

// Returns the value only if it is one of the allowed values (for example a status filter)
export function readEnum<T extends string>(value: unknown, allowed: readonly T[]): T | undefined {
  return allowed.includes(value as T) ? (value as T) : undefined;
}