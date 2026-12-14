import axios from 'axios';
import type { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { API_ENDPOINTS } from '../constants/apiEndpoints';


/**
 * HOW AN API CALL WORKS IN THIS APP (one path, always the same):
 *
 *   Page / component  ->  services/*.service.ts  ->  this axios instance  ->  backend
 *   (e.g. AdminHospitals.tsx calls getAdminHospitals() in admin.service.ts)
 *
 * - Pages never import axios or this file. They only call functions from src/services
 *   (ESLint blocks it, see eslint.config.js).
 * - Every URL comes from constants/apiEndpoints.ts.
 * - This file adds the access token to each request, and when the token has expired (401)
 *   it gets a new one with the refresh-token cookie and repeats the request once.
 */

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api';

// withCredentials: sends the refresh-token cookie
const api = axios.create({ baseURL: BASE_URL, withCredentials: true });

let accessToken: string | null = null;
let onSessionExpired: (() => void) | null = null;

export const setAccessToken = (token: string | null): void => {
  accessToken = token;
};
export const setSessionExpiredHandler = (handler: (() => void) | null): void => {
  onSessionExpired = handler;
};

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  try {
    // plain axios, so this call does not go through the interceptor below
    const response = await axios.post(`${BASE_URL}${API_ENDPOINTS.AUTH.REFRESH}`, {}, { withCredentials: true });
    const token = response.data.data.accessToken as string;
    setAccessToken(token);
    return token;
  } catch {
    setAccessToken(null);
    return null;
  }
}

type RetryableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetryableConfig | undefined;
    const isAuthCall = original?.url?.startsWith('/auth/');

    if (error.response?.status === 401 && original && !original._retry && !isAuthCall) {
      original._retry = true;
      // If 5 requests fail together, only one refresh call is made
      refreshPromise ??= refreshAccessToken().finally(() => {
        refreshPromise = null;
      });
      const token = await refreshPromise;
      if (token) {
        original.headers.Authorization = `Bearer ${token}`;
        return api(original);
      }
      onSessionExpired?.();
    }
    return Promise.reject(error);
  },
);

/**
 * Private files (documents, photos) need the token, so a normal <a href> cannot open them.
 * The file is downloaded through axios (the interceptor adds the token) and shown in a new tab.
 */
export const openPrivateFile = async (url: string): Promise<void> => {
  const tab = window.open('', '_blank'); // open first: browsers block pop-ups opened after an await
  try {
    const response = await api.get<Blob>(url, { responseType: 'blob' });
    const objectUrl = URL.createObjectURL(response.data);
    if (tab) tab.location.href = objectUrl;
    else window.location.href = objectUrl;
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
  } catch (error) {
    tab?.close();
    throw error;
  }
};

export default api;