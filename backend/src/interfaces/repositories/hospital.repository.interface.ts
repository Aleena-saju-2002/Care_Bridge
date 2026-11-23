import { HospitalStatus } from '../../constants/enums';
import IHospital from '../models/hospital.interface';

export interface HospitalListItem {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  status: HospitalStatus;
  isBlocked: boolean;
  isEmailVerified: boolean;
  createdAt: Date;
}

export interface HospitalQuery {
  page: number;
  limit: number;
  search?: string;
  status?: HospitalStatus;
}

export interface PaginatedResult<T> {
  data: T[];
  pagination: { total: number; page: number; limit: number; totalPages: number };
}

export interface HospitalStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  blocked: number;
}

// Every method HospitalService, AdminHospitalService and HospitalAccountAdapter use.
export default interface IHospitalRepository {
  create(data: Partial<IHospital>): Promise<IHospital>;
  findById(id: string): Promise<IHospital | null>;
  findByEmail(email: string): Promise<IHospital | null>;
  findByEmailWithPassword(email: string): Promise<IHospital | null>;
  findByRegistrationNumber(registrationNumber: string): Promise<IHospital | null>;
  findAll(): Promise<IHospital[]>;
  findPage(query: HospitalQuery): Promise<PaginatedResult<HospitalListItem>>;
  delete(id: string): Promise<void>;
  markEmailVerified(id: string): Promise<void>;
  updatePassword(id: string, passwordHash: string): Promise<void>;
  updateVerification(id: string, status: HospitalStatus, rejectionReason: string, adminId: string): Promise<void>;
  setBlocked(id: string, isBlocked: boolean): Promise<IHospital | null>;
  getStats(): Promise<HospitalStats>;
}