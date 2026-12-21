// What each service can do, as seen by the controllers.
// Controllers depend on these interfaces, not on the service classes (Dependency Inversion).
// container.ts decides which class is used for each one.
import { AuthAccount } from './auth/account.interface';
import IUser from './models/user.interface';
import { IUserStats } from './repositories/admin.repository.interface';
import {
  HospitalListItem,
  HospitalOption,
  HospitalQuery,
  HospitalStats,
  PaginatedResult,
} from './repositories/hospital.repository.interface';
import {
  CampaignQuery,
  MedicalRequestQuery,
  MedicalRequestStats,
} from './repositories/medical-request.repository.interface';
import IUserSignupDTO from '../dto/user/user-signup.dto';
import { Role } from '../constants/enums';
import { HospitalAdminDTO, HospitalDirectoryDTO, HospitalPublicDTO } from '../mappers/hospital.mapper';
import { CampaignUpdateDTO } from '../mappers/campaign-update.mapper';
import {
  CampaignDTO,
  MedicalRequestDetailDTO,
  MedicalRequestSummaryDTO,
  ReviewDetailDTO,
  ReviewListItemDTO,
} from '../mappers/medical-request.mapper';

type Files = Record<string, string>; // { fieldName: storedFileName }
type ReviewQuery = Omit<MedicalRequestQuery, 'hospitalId'>;

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  user: AuthAccount['profile'] & { role: Role };
}

export interface IAuthService {
  readonly resendAfterSeconds: number;
  login(email: string, password: string): Promise<AuthSession>;
  googleLogin(idToken: string): Promise<AuthSession>;
  refresh(refreshToken: string): Promise<AuthSession>;
  logout(refreshToken?: string): Promise<void>;
  verifyEmail(email: string, otp: string): Promise<void>;
  resendOtp(email: string): Promise<void>;
  forgotPassword(email: string): Promise<void>;
  verifyForgotOtp(email: string, otp: string): Promise<void>;
  resetPassword(email: string, newPassword: string): Promise<void>;
}

export interface IUserService {
  signup(data: IUserSignupDTO): Promise<IUser>;
}

export interface IAdminService {
  getAllUsers(page: number, limit: number, search: string): Promise<{ users: IUser[]; total: number }>;
  getStats(): Promise<IUserStats>;
  updateBlockStatus(userId: string, isBlocked: boolean, adminId: string): Promise<IUser>;
}

export interface IHospitalService {
  register(body: Record<string, string>, files: Files): Promise<HospitalPublicDTO>;
  listApproved(query: HospitalQuery): Promise<PaginatedResult<HospitalDirectoryDTO>>;
  listApprovedOptions(): Promise<HospitalOption[]>;
  getMyStatus(hospitalId: string): Promise<{
    hospital: HospitalPublicDTO;
    verificationStatus: HospitalPublicDTO['verificationStatus'];
    rejectionReason?: string;
    isEmailVerified: boolean;
    isBlocked: boolean;
  }>;
}

export interface IAdminHospitalService {
  list(query: HospitalQuery): Promise<PaginatedResult<HospitalListItem>>;
  getStats(): Promise<HospitalStats>;
  getDetails(hospitalId: string): Promise<HospitalAdminDTO>;
  approve(hospitalId: string, adminId: string): Promise<void>;
  reject(hospitalId: string, reason: string, adminId: string): Promise<void>;
  setBlocked(hospitalId: string, isBlocked: boolean): Promise<void>;
  rerunVerification(hospitalId: string): Promise<void>;
  applySuggestion(hospitalId: string, field: string, adminId: string): Promise<void>;
  getDocumentFileName(hospitalId: string, field: string): Promise<string>;
}

export interface IMedicalRequestService {
  create(patientId: string, body: Record<string, string>, files: Files): Promise<MedicalRequestSummaryDTO>;
  listMine(patientId: string): Promise<MedicalRequestSummaryDTO[]>;
  getMine(patientId: string, requestId: string): Promise<MedicalRequestDetailDTO>;
  editCampaign(patientId: string, requestId: string, body: Record<string, unknown>): Promise<MedicalRequestDetailDTO>;
}

export interface IHospitalMedicalRequestService {
  list(hospitalId: string, query: ReviewQuery): Promise<PaginatedResult<ReviewListItemDTO>>;
  stats(hospitalId: string): Promise<MedicalRequestStats>;
  getDetails(hospitalId: string, requestId: string): Promise<ReviewDetailDTO>;
  approve(hospitalId: string, requestId: string, note: unknown): Promise<void>;
  reject(hospitalId: string, requestId: string, reason: unknown): Promise<void>;
  getDocumentFileName(hospitalId: string, requestId: string, field: string): Promise<string>;
  rerunAiVerification(hospitalId: string, requestId: string): Promise<void>;
}

export interface IAdminMedicalRequestService {
  list(query: ReviewQuery): Promise<PaginatedResult<ReviewListItemDTO>>;
  stats(): Promise<MedicalRequestStats>;
  getDetails(requestId: string): Promise<ReviewDetailDTO>;
  approve(requestId: string, adminId: string, note: unknown): Promise<void>;
  reject(requestId: string, adminId: string, reason: unknown): Promise<void>;
  getDocumentFileName(requestId: string, field: string): Promise<string>;
  rerunAiVerification(requestId: string): Promise<void>;
}

export interface ICampaignService {
  list(query: CampaignQuery): Promise<PaginatedResult<CampaignDTO>>;
  listEmergency(page: number, limit: number): Promise<PaginatedResult<CampaignDTO>>;
  getOne(campaignId: string): Promise<CampaignDTO>;
  getPhotoFileName(campaignId: string): Promise<string>;
}

export interface ICampaignUpdateService {
  // patient side
  post(patientId: string, requestId: string, message: unknown, photos: string[]): Promise<CampaignUpdateDTO>;
  remove(patientId: string, requestId: string, updateId: string): Promise<string[]>; // returns the photo file names to delete
  // donor side (every logged-in user can read)
  list(campaignId: string, userId: string, page: number, limit: number): Promise<PaginatedResult<CampaignUpdateDTO>>;
  react(campaignId: string, updateId: string, userId: string, reaction: unknown): Promise<CampaignUpdateDTO>;
  getPhotoFileName(campaignId: string, updateId: string, index: number): Promise<string>;
}