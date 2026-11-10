import IHospital from '../interfaces/models/hospital.interface';
import IHospitalRepository from '../interfaces/repositories/hospital.repository.interface';
import HospitalModel from '../models/hospital.model';
import { VerificationStatus } from '../constants/enums';

export default class HospitalRepository implements IHospitalRepository {
  create(data: Partial<IHospital>): Promise<IHospital> {
    return HospitalModel.create(data);
  }
  findById(id: string): Promise<IHospital | null> {
    return HospitalModel.findById(id);
  }
  findByEmail(email: string): Promise<IHospital | null> {
    return HospitalModel.findOne({ representativeEmail: email.toLowerCase() });
  }
  findByEmailWithPassword(email: string): Promise<IHospital | null> {
    return HospitalModel.findOne({ representativeEmail: email.toLowerCase() }).select('+password');
  }
  findByRegistrationNumber(registrationNumber: string): Promise<IHospital | null> {
    return HospitalModel.findOne({ registrationNumber });
  }
  findAll(): Promise<IHospital[]> {
    return HospitalModel.find().sort({ createdAt: -1 });
  }
  async markEmailVerified(id: string): Promise<void> {
    await HospitalModel.findByIdAndUpdate(id, { isEmailVerified: true });
  }
  async updatePassword(id: string, passwordHash: string): Promise<void> {
    await HospitalModel.findByIdAndUpdate(id, { password: passwordHash });
  }
  updateVerification(id: string, status: VerificationStatus, reason: string, adminId: string): Promise<IHospital | null> {
    return HospitalModel.findByIdAndUpdate(
      id,
      { verificationStatus: status, rejectionReason: reason, verifiedBy: adminId, verifiedAt: new Date() },
      { new: true },
    );
  }
  async delete(id: string): Promise<void> {
    await HospitalModel.findByIdAndDelete(id);
  }
}