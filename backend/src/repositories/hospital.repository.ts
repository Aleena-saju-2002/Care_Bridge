import { injectable } from 'tsyringe';
import { Types } from 'mongoose';
import HospitalModel from '../models/hospital.model';
import IHospital from '../interfaces/models/hospital.interface';
import IHospitalRepository, {
  HospitalListItem,
  HospitalOption,
  HospitalQuery,
  HospitalStats,
  PaginatedResult,
} from '../interfaces/repositories/hospital.repository.interface';
import { HospitalStatus } from '../constants/enums';
import { CorrectableField, IAutoVerification } from '../interfaces/verification.interface';
import BaseRepository from './base.repository';

const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const cleanEmail = (email: string) => email.trim().toLowerCase();

// A hospital users may see: approved by the admin, email verified, not blocked
const VISIBLE_TO_USERS = { verificationStatus: HospitalStatus.APPROVED, isEmailVerified: true, isBlocked: false };

// findById, findAll, create, updateById, deleteById, count and paginate: inherited from BaseRepository
@injectable()
export default class HospitalRepository extends BaseRepository<IHospital> implements IHospitalRepository {
  constructor() {
    super(HospitalModel);
  }

  findByEmail(email: string): Promise<IHospital | null> {
    return this.findOne({ representativeEmail: cleanEmail(email) });
  }

  // password has `select: false` in the schema, so login has to ask for it
  findByEmailWithPassword(email: string): Promise<IHospital | null> {
    return this._model.findOne({ representativeEmail: cleanEmail(email) }).select('+password').lean<IHospital>().exec();
  }

  findByRegistrationNumber(registrationNumber: string): Promise<IHospital | null> {
    return this.findOne({ registrationNumber: registrationNumber.trim() });
  }

  // Admin list: every hospital, with search and status filter
  async findPage({ page, limit, search, status }: HospitalQuery): Promise<PaginatedResult<HospitalListItem>> {
    const filter: Record<string, unknown> = {};
    if (status) filter.verificationStatus = status;
    if (search) {
      const pattern = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ hospitalName: pattern }, { representativeEmail: pattern }, { registrationNumber: pattern }];
    }

    const result = await this.paginate(filter, { page, limit });
    // Map the real schema field names to the list shape
    const data: HospitalListItem[] = result.data.map((hospital) => ({
      _id: String(hospital._id),
      name: hospital.hospitalName,
      email: hospital.representativeEmail,
      phone: hospital.phone,
      status: hospital.verificationStatus as HospitalStatus,
      isBlocked: hospital.isBlocked,
      isEmailVerified: hospital.isEmailVerified,
      createdAt: hospital.createdAt,
      verificationScore: hospital.autoVerification?.score ?? null,
    }));
    return { data, pagination: result.pagination };
  }

  // User list: only hospitals users may see
  findApprovedPage({ page, limit, search }: HospitalQuery): Promise<PaginatedResult<IHospital>> {
    const filter: Record<string, unknown> = { ...VISIBLE_TO_USERS };
    if (search) {
      const pattern = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ hospitalName: pattern }, { city: pattern }, { district: pattern }, { state: pattern }];
    }
    return this.paginate(filter, { page, limit, sort: { hospitalName: 1 } });
  }

  // Name + place of every approved hospital, for the "Select hospital" dropdown
  async findApprovedOptions(): Promise<HospitalOption[]> {
    const hospitals = await this._model
      .find(VISIBLE_TO_USERS, { hospitalName: 1, city: 1, district: 1 })
      .sort({ hospitalName: 1 })
      .lean<IHospital[]>()
      .exec();
    return hospitals.map((h) => ({ _id: String(h._id), hospitalName: h.hospitalName, city: h.city, district: h.district }));
  }

  async markEmailVerified(id: string): Promise<void> {
    await this.updateById(id, { isEmailVerified: true });
  }

  async updatePassword(id: string, passwordHash: string): Promise<void> {
    await this.updateById(id, { password: passwordHash });
  }

  async updateVerification(id: string, status: HospitalStatus, rejectionReason: string, adminId: string): Promise<void> {
    await this.updateById(id, {
      verificationStatus: status,
      rejectionReason,
      verifiedBy: new Types.ObjectId(adminId),
      verifiedAt: new Date(),
    });
  }

  setBlocked(id: string, isBlocked: boolean): Promise<IHospital | null> {
    return this.updateById(id, { isBlocked });
  }

  async getStats(): Promise<HospitalStats> {
    const [total, pending, approved, rejected, blocked] = await Promise.all([
      this.count(),
      this.count({ verificationStatus: HospitalStatus.PENDING }),
      this.count({ verificationStatus: HospitalStatus.APPROVED }),
      this.count({ verificationStatus: HospitalStatus.REJECTED }),
      this.count({ isBlocked: true }),
    ]);
    return { total, pending, approved, rejected, blocked };
  }

  async saveAutoVerification(id: string, report: IAutoVerification): Promise<void> {
    await this.updateById(id, { autoVerification: report });
  }

  // Same phone (compared on the last 10 digits) used by ANOTHER hospital
  findOtherByPhone(lastTenDigits: string, excludeId: string): Promise<IHospital | null> {
    const digitsWithSeparators = lastTenDigits.split('').join('\\D*'); // "48423" matches "0484-23..."
    return this.findOne({ _id: { $ne: excludeId }, phone: { $regex: `${digitsWithSeparators}$` } });
  }

  // Another hospital with exactly the same name (case and extra spaces ignored)
  findOtherByName(hospitalName: string, excludeId: string): Promise<IHospital | null> {
    const words = hospitalName.trim().split(/\s+/).map(escapeRegex).join('\\s+');
    return this.findOne({ _id: { $ne: excludeId }, hospitalName: { $regex: `^${words}$`, $options: 'i' } });
  }

  async updateCorrectableField(id: string, field: CorrectableField, value: string): Promise<void> {
    await this.updateById(id, { [field]: value });
  }
}