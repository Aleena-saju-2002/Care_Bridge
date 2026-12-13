import api from './api';
import { API_ENDPOINTS } from '../constants/apiEndpoints';
import type { ApiResponse, DataResponse } from '../types/api';
import type { Session } from '../types/auth';

// Token helpers for AuthContext (so it does not import services/api.ts directly)
export { setAccessToken, setSessionExpiredHandler } from './api';

export interface SignupData {
  name: string;
  email: string;
  password: string;
  dob: string;
}

const { AUTH, USERS } = API_ENDPOINTS;

export const login = async (email: string, password: string): Promise<Session> =>
  (await api.post<DataResponse<Session>>(AUTH.LOGIN, { email, password })).data.data;

export const loginWithGoogle = async (idToken: string): Promise<Session> =>
  (await api.post<DataResponse<Session>>(AUTH.GOOGLE, { idToken })).data.data;

export const refreshSession = async (): Promise<Session> =>
  (await api.post<DataResponse<Session>>(AUTH.REFRESH)).data.data;

export const logout = async (): Promise<ApiResponse> => (await api.post<ApiResponse>(AUTH.LOGOUT)).data;

export const signup = async (payload: SignupData): Promise<ApiResponse> =>
  (await api.post<ApiResponse>(USERS.SIGNUP, payload)).data;

export const verifyOtp = async (email: string, otp: string): Promise<ApiResponse> =>
  (await api.post<ApiResponse>(AUTH.VERIFY_OTP, { email, otp })).data;

export const resendOtp = async (email: string): Promise<ApiResponse<{ resendAfterSeconds: number }>> =>
  (await api.post<ApiResponse<{ resendAfterSeconds: number }>>(AUTH.RESEND_OTP, { email })).data;

export const forgotPassword = async (email: string): Promise<ApiResponse> =>
  (await api.post<ApiResponse>(AUTH.FORGOT_PASSWORD, { email })).data;

export const verifyForgotPasswordOtp = async (email: string, otp: string): Promise<ApiResponse> =>
  (await api.post<ApiResponse>(AUTH.VERIFY_FORGOT_OTP, { email, otp })).data;

export const resetPassword = async (email: string, newPassword: string): Promise<ApiResponse> =>
  (await api.post<ApiResponse>(AUTH.RESET_PASSWORD, { email, newPassword })).data;