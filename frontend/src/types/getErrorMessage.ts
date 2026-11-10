import axios from 'axios';

export function getErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) return 'Cannot reach the server. Please check your internet connection.';
    const message = (error.response.data as { message?: string } | undefined)?.message;
    return message ?? fallback;
  }
  return fallback;
}