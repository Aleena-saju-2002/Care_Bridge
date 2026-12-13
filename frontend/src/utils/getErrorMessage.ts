import axios from 'axios';

// Reads the { success: false, message } error response sent by the backend
export function getErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) return 'Cannot reach the server. Please check your internet connection.';
    const message = (error.response.data as { message?: string } | undefined)?.message;
    return message ?? fallback;
  }
  return fallback;
}

// The HTTP status of a failed API call (for example 403), or undefined
export function getErrorStatus(error: unknown): number | undefined {
  return axios.isAxiosError(error) ? error.response?.status : undefined;
}