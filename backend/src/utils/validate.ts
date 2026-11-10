import { Request } from 'express';
import AppError from '../errors/app.error';
import { HttpStatus } from '../constants/enums';
import { MESSAGES } from '../constants/messages';

export const MIN_AGE = 18;

export const normalizeEmail = (email: string): string => email.trim().toLowerCase();

export function requireFields(body: Record<string, unknown> | undefined, fields: readonly string[]): void {
  for (const field of fields) {
    const value = body?.[field];
    if (value === undefined || value === null || String(value).trim() === '') {
      throw new AppError(MESSAGES.VALIDATION.FIELD_REQUIRED(field), HttpStatus.BAD_REQUEST);
    }
  }
}

export function requireUserId(req: Request): string {
  const id = req.user?.userId;
  if (!id) throw new AppError(MESSAGES.AUTH.TOKEN_MISSING, HttpStatus.UNAUTHORIZED);
  return id;
}

export function calculateAge(dob: Date, today: Date = new Date()): number {
  let age = today.getUTCFullYear() - dob.getUTCFullYear();
  const monthDiff = today.getUTCMonth() - dob.getUTCMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getUTCDate() < dob.getUTCDate())) age -= 1;
  return age;
}