import { MIN_AGE } from '../constants/app';

export const isValidEmail = (value: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
export const isSixDigitOtp = (value: string): boolean => /^\d{6}$/.test(value);

// Latest birth date allowed (today minus 18 years), as YYYY-MM-DD
export const getMaxDob = (minAge: number = MIN_AGE): string => {
  const date = new Date();
  date.setFullYear(date.getFullYear() - minAge);
  return date.toISOString().split('T')[0];
};

export const isAdult = (dob: string): boolean => Boolean(dob) && dob <= getMaxDob();