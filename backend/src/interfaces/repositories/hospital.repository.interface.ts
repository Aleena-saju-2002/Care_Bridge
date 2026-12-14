import { HospitalStatus } from '../../constants/enums';
import IHospital from '../models/hospital.interface';
import { CorrectableField, IAutoVerification } from '../verification.interface';
import IBaseRepository, { PaginatedResult } from './base.repository.interface';

// PaginatedResult now lives in the base interface; exported here too so old imports keep working
export type { PaginatedResult };

export interface HospitalListItem {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  status: HospitalStatus;
  isBlocked: boolean;
  isEmailVerified: boolean;
  createdAt: Date;
  verificationScore: number | null; // null = not checked yet
}

export interface HospitalOption {
  _id: string;
  hospitalName: string;
  city: string;
  district: string;
}

export interface HospitalQuery {
  page: number;
  limit: number;
  search?: string;
  status?: HospitalStatus;
}

export interface HospitalStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  blocked: number;
}

// Hospital queries. create, findById, findAll, updateById, deleteById and count come from IBaseRepository.
export default interface IHospitalRepository extends IBaseRepository<IHospital> {
  findByEmail(email: string): Promise<IHospital | null>;
  findByEmailWithPassword(email: string): Promise<IHospital | null>;
  findByRegistrationNumber(registrationNumber: string): Promise<IHospital | null>;
  findPage(query: HospitalQuery): Promise<PaginatedResult<HospitalListItem>>;
  findApprovedPage(query: HospitalQuery): Promise<PaginatedResult<IHospital>>;
  findApprovedOptions(): Promise<HospitalOption[]>;
  markEmailVerified(id: string): Promise<void>;
  updatePassword(id: string, passwordHash: string): Promise<void>;
  updateVerification(id: string, status: HospitalStatus, rejectionReason: string, adminId: string): Promise<void>;
  setBlocked(id: string, isBlocked: boolean): Promise<IHospital | null>;
  getStats(): Promise<HospitalStats>;
  saveAutoVerification(id: string, report: IAutoVerification): Promise<void>;
  findOtherByPhone(lastTenDigits: string, excludeId: string): Promise<IHospital | null>;
  findOtherByName(hospitalName: string, excludeId: string): Promise<IHospital | null>;
  updateCorrectableField(id: string, field: CorrectableField, value: string): Promise<void>;
}