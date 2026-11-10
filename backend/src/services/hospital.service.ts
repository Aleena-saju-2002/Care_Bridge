import IHospitalRepository from '../interfaces/repositories/hospital.repository.interface';
import { IOtpService, IPasswordHasher } from '../interfaces/ports';
import { AccountType, HttpStatus, OtpPurpose, VerificationStatus } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import AppError from '../errors/app.error';
import HospitalMapper from '../mappers/hospital.mapper';
import { normalizeEmail } from '../utils/validate';
import { pickHospitalFields, validateHospitalRegistration } from '../validators/hospital.validator';

export default class HospitalService {
  constructor(
    private readonly hospitals: IHospitalRepository,
    private readonly hasher: IPasswordHasher,
    private readonly otp: IOtpService,
  ) {}

  // `files` is a plain map { fieldName: storedFileName }. The controller builds it,
  // so this service does not depend on Multer.
  async register(body: Record<string, string>, files: Record<string, string>) {
    validateHospitalRegistration(body, files);

    const data = pickHospitalFields(body);
    const email = normalizeEmail(data.representativeEmail);

    if (await this.hospitals.findByEmail(email)) {
      throw new AppError(MESSAGES.HOSPITAL.EMAIL_EXISTS, HttpStatus.CONFLICT);
    }
    if (await this.hospitals.findByRegistrationNumber(data.registrationNumber)) {
      throw new AppError(MESSAGES.HOSPITAL.REG_EXISTS, HttpStatus.CONFLICT);
    }

    const hospital = await this.hospitals.create({
      ...data,
      ...files,
      representativeEmail: email,
      yearEstablished: Number(data.yearEstablished),
      password: await this.hasher.hash(body.password),
      verificationStatus: VerificationStatus.PENDING,
      isEmailVerified: false,
      isBlocked: false,
    } as never);

    try {
      await this.otp.send(email, AccountType.HOSPITAL, OtpPurpose.REGISTRATION);
    } catch (error) {
      await this.hospitals.delete(hospital._id.toString()); // roll back, nothing half-saved
      throw error;
    }
    return HospitalMapper.toPublic(hospital);
  }

  async getMyStatus(hospitalId: string) {
    const hospital = await this.hospitals.findById(hospitalId);
    if (!hospital) throw new AppError(MESSAGES.HOSPITAL.NOT_FOUND, HttpStatus.NOT_FOUND);
    return {
      hospital: HospitalMapper.toPublic(hospital),
      verificationStatus: hospital.verificationStatus,
      rejectionReason: hospital.rejectionReason,
      isEmailVerified: hospital.isEmailVerified,
      isBlocked: hospital.isBlocked,
    };
  }

  async listForAdmin() {
    const list = await this.hospitals.findAll();
    return list.map((h) => HospitalMapper.toAdmin(h));
  }

  async approve(hospitalId: string, adminId: string): Promise<void> {
    const hospital = await this.hospitals.findById(hospitalId);
    if (!hospital) throw new AppError(MESSAGES.HOSPITAL.NOT_FOUND, HttpStatus.NOT_FOUND);
    if (!hospital.isEmailVerified) throw new AppError(MESSAGES.HOSPITAL.EMAIL_UNVERIFIED, HttpStatus.BAD_REQUEST);
    await this.hospitals.updateVerification(hospitalId, VerificationStatus.APPROVED, '', adminId);
  }

  async reject(hospitalId: string, reason: string, adminId: string): Promise<void> {
    if (!reason.trim()) throw new AppError(MESSAGES.HOSPITAL.REASON_REQUIRED, HttpStatus.BAD_REQUEST);
    const hospital = await this.hospitals.findById(hospitalId);
    if (!hospital) throw new AppError(MESSAGES.HOSPITAL.NOT_FOUND, HttpStatus.NOT_FOUND);
    await this.hospitals.updateVerification(hospitalId, VerificationStatus.REJECTED, reason.trim(), adminId);
  }
}