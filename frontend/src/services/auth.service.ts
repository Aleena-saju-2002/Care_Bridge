import api from './api';
import type { Session } from '../types/auth';

// Same shape as the backend's successResponse / errorResponse
export interface ApiResponse<T = undefined> {
  success: boolean;
  message: string;
  data?: T;
}

export interface SignupData {
  name: string;
  email: string;
  password: string;
  dob: string;
}

const data = <T>(response: { data: ApiResponse<T> }): T => response.data.data as T;
const body = <T = undefined>(response: { data: ApiResponse<T> }): ApiResponse<T> => response.data;

export const login = async (email: string, password: string): Promise<Session> =>
  data<Session>(await api.post('/auth/login', { email, password }));

export const loginWithGoogle = async (idToken: string): Promise<Session> =>
  data<Session>(await api.post('/auth/google', { idToken }));

export const refreshSession = async (): Promise<Session> =>
  data<Session>(await api.post('/auth/refresh'));

export const logout = async () => body(await api.post('/auth/logout'));

export const signup = async (payload: SignupData) => body(await api.post('/users/signup', payload));

export const verifyOtp = async (email: string, otp: string) =>
  body(await api.post('/auth/verify-otp', { email, otp }));

export const resendOtp = async (email: string) =>
  body<{ resendAfterSeconds: number }>(await api.post('/auth/resend-otp', { email }));

export const forgotPassword = async (email: string) => body(await api.post('/auth/forgot-password', { email }));

export const verifyForgotPasswordOtp = async (email: string, otp: string) =>
  body(await api.post('/auth/verify-forgot-password-otp', { email, otp }));

export const resetPassword = async (email: string, newPassword: string) =>
  body(await api.post('/auth/reset-password', { email, newPassword }));