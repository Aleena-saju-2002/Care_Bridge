import IHospital from '../models/hospital.interface';
import { VerificationStatus } from '../../constants/enums';

export default interface IHospitalRepository {
  create(data: Partial<IHospital>): Promise<IHospital>;
  findById(id: string): Promise<IHospital | null>;
  findByEmail(email: string): Promise<IHospital | null>;
  findByEmailWithPassword(email: string): Promise<IHospital | null>;
  findByRegistrationNumber(registrationNumber: string): Promise<IHospital | null>;
  findAll(): Promise<IHospital[]>;
  markEmailVerified(id: string): Promise<void>;
  updatePassword(id: string, passwordHash: string): Promise<void>;
  updateVerification(id: string, status: VerificationStatus, reason: string, adminId: string): Promise<IHospital | null>;
  delete(id: string): Promise<void>;
}