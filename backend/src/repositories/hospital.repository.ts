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

const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const cleanEmail = (email: string) => email.trim().toLowerCase();

// Filter shape for the admin list (Mongoose 9 has no "FilterQuery" type any more)
interface HospitalFilter {
  verificationStatus?: HospitalStatus;
  $or?: Array<{ hospitalName: RegExp } | { representativeEmail: RegExp } | { registrationNumber: RegExp }>;
}

@injectable()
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
      verificationScore: hospital.autoVerification?.score ?? null,
    }));

    return { data, pagination: { total, page, limit, totalPages: Math.max(Math.ceil(total / limit), 1) } };
  }

  // Hospitals a user may see: approved by admin, email verified, not blocked
  async findApprovedPage({ page, limit, search }: HospitalQuery): Promise<PaginatedResult<IHospital>> {
    const filter: Record<string, unknown> = {
      verificationStatus: HospitalStatus.APPROVED,
      isEmailVerified: true,
      isBlocked: false,
    };
    if (search) {
      const pattern = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ hospitalName: pattern }, { city: pattern }, { district: pattern }, { state: pattern }];
    }

    const [data, total] = await Promise.all([
      HospitalModel.find(filter)
        .sort({ hospitalName: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean<IHospital[]>(),
      HospitalModel.countDocuments(filter),
    ]);
    return { data, pagination: { total, page, limit, totalPages: Math.max(Math.ceil(total / limit), 1) } };
  }

  // Name + place of every approved hospital, for the "Select hospital" dropdown
  async findApprovedOptions(): Promise<HospitalOption[]> {
    const hospitals = await HospitalModel.find(
      { verificationStatus: HospitalStatus.APPROVED, isEmailVerified: true, isBlocked: false },
      { hospitalName: 1, city: 1, district: 1 },
    )
      .sort({ hospitalName: 1 })
      .lean<IHospital[]>();
    return hospitals.map((h) => ({ _id: String(h._id), hospitalName: h.hospitalName, city: h.city, district: h.district }));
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

  async saveAutoVerification(id: string, report: IAutoVerification): Promise<void> {
    await HospitalModel.findByIdAndUpdate(id, { autoVerification: report });
  }

  // Same phone (compared on the last 10 digits) used by ANOTHER hospital
  findOtherByPhone(lastTenDigits: string, excludeId: string): Promise<IHospital | null> {
    const digitsWithSeparators = lastTenDigits.split('').join('\\D*'); // "48423" matches "0484-23..."
    return HospitalModel.findOne({
      _id: { $ne: excludeId },
      phone: { $regex: `${digitsWithSeparators}$` },
    }).lean<IHospital>();
  }

  // Another hospital with exactly the same name (case and extra spaces ignored)
  findOtherByName(hospitalName: string, excludeId: string): Promise<IHospital | null> {
    const words = hospitalName.trim().split(/\s+/).map(escapeRegex).join('\\s+');
    return HospitalModel.findOne({
      _id: { $ne: excludeId },
      hospitalName: { $regex: `^${words}$`, $options: 'i' },
    }).lean<IHospital>();
  }

  async updateCorrectableField(id: string, field: CorrectableField, value: string): Promise<void> {
    await HospitalModel.findByIdAndUpdate(id, { [field]: value });
  }
}