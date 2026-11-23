import { Types } from 'mongoose';
import HospitalModel from '../models/hospital.model';
import IHospital from '../interfaces/models/hospital.interface';
import IHospitalRepository, {
  HospitalListItem,
  HospitalQuery,
  HospitalStats,
  PaginatedResult,
} from '../interfaces/repositories/hospital.repository.interface';
import { HospitalStatus } from '../constants/enums';

const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const cleanEmail = (email: string) => email.trim().toLowerCase();

// Filter shape for the admin list (Mongoose 9 has no "FilterQuery" type any more)
interface HospitalFilter {
  verificationStatus?: HospitalStatus;
  $or?: Array<{ hospitalName: RegExp } | { representativeEmail: RegExp } | { registrationNumber: RegExp }>;
}

export default class HospitalRepository implements IHospitalRepository {
  async create(data: Partial<IHospital>): Promise<IHospital> {
    const hospital = await HospitalModel.create(data);
    return hospital.toObject() as IHospital;
  }

  async findById(id: string): Promise<IHospital | null> {
    if (!Types.ObjectId.isValid(id)) return null;
    return HospitalModel.findById(id).lean<IHospital>();
  }

  findByEmail(email: string): Promise<IHospital | null> {
    return HospitalModel.findOne({ representativeEmail: cleanEmail(email) }).lean<IHospital>();
  }

  // password has `select: false` in the schema, so login has to ask for it
  findByEmailWithPassword(email: string): Promise<IHospital | null> {
    return HospitalModel.findOne({ representativeEmail: cleanEmail(email) })
      .select('+password')
      .lean<IHospital>();
  }

  findByRegistrationNumber(registrationNumber: string): Promise<IHospital | null> {
    return HospitalModel.findOne({ registrationNumber: registrationNumber.trim() }).lean<IHospital>();
  }

  findAll(): Promise<IHospital[]> {
    return HospitalModel.find().sort({ createdAt: -1 }).lean<IHospital[]>();
  }

  async findPage({ page, limit, search, status }: HospitalQuery): Promise<PaginatedResult<HospitalListItem>> {
    const filter: HospitalFilter = {};
    if (status) filter.verificationStatus = status;
    if (search) {
      const pattern = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ hospitalName: pattern }, { representativeEmail: pattern }, { registrationNumber: pattern }];
    }

    const [hospitals, total] = await Promise.all([
      HospitalModel.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean<IHospital[]>(),
      HospitalModel.countDocuments(filter),
    ]);

    // Map the real schema field names to the list shape
    const data: HospitalListItem[] = hospitals.map((hospital) => ({
      _id: String(hospital._id),
      name: hospital.hospitalName,
      email: hospital.representativeEmail,
      phone: hospital.phone,
      status: hospital.verificationStatus as HospitalStatus,
      isBlocked: hospital.isBlocked,
      isEmailVerified: hospital.isEmailVerified,
      createdAt: hospital.createdAt,
    }));

    return { data, pagination: { total, page, limit, totalPages: Math.max(Math.ceil(total / limit), 1) } };
  }

  async delete(id: string): Promise<void> {
    await HospitalModel.findByIdAndDelete(id);
  }

  async markEmailVerified(id: string): Promise<void> {
    await HospitalModel.findByIdAndUpdate(id, { isEmailVerified: true });
  }

  async updatePassword(id: string, passwordHash: string): Promise<void> {
    await HospitalModel.findByIdAndUpdate(id, { password: passwordHash });
  }

  async updateVerification(
    id: string,
    status: HospitalStatus,
    rejectionReason: string,
    adminId: string,
  ): Promise<void> {
    await HospitalModel.findByIdAndUpdate(id, {
      verificationStatus: status,
      rejectionReason,
      verifiedBy: new Types.ObjectId(adminId),
      verifiedAt: new Date(),
    });
  }

  async setBlocked(id: string, isBlocked: boolean): Promise<IHospital | null> {
    if (!Types.ObjectId.isValid(id)) return null;
    return HospitalModel.findByIdAndUpdate(id, { isBlocked }, { returnDocument: 'after' }).lean<IHospital>();
  }

  async getStats(): Promise<HospitalStats> {
    const [total, pending, approved, rejected, blocked] = await Promise.all([
      HospitalModel.countDocuments(),
      HospitalModel.countDocuments({ verificationStatus: HospitalStatus.PENDING }),
      HospitalModel.countDocuments({ verificationStatus: HospitalStatus.APPROVED }),
      HospitalModel.countDocuments({ verificationStatus: HospitalStatus.REJECTED }),
      HospitalModel.countDocuments({ isBlocked: true }),
    ]);
    return { total, pending, approved, rejected, blocked };
  }
}