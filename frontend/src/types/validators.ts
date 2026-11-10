export const isValidEmail = (value: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
export const isSixDigitOtp = (value: string): boolean => /^\d{6}$/.test(value);