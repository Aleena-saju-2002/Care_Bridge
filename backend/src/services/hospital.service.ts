import IHospitalRepository, { HospitalQuery } from '../interfaces/repositories/hospital.repository.interface';
import IUserRepository from '../interfaces/repositories/user.repository.interface';
import IHospital from '../interfaces/models/hospital.interface';
import { IOtpService, IPasswordHasher } from '../interfaces/ports';
import { IHospitalVerifier } from '../interfaces/verification.interface';
import { AccountType, HospitalStatus, HttpStatus, OtpPurpose } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import AppError from '../errors/app.error';
import HospitalMapper from '../mappers/hospital.mapper';
import { normalizeEmail } from '../utils/validate';
import { pickHospitalFields, validateHospitalRegistration } from '../validators/hospital.validator';

export default class HospitalService {
  constructor(
    private readonly hospitals: IHospitalRepository,
    private readonly users: IUserRepository,
    private readonly hasher: IPasswordHasher,
    private readonly otp: IOtpService,
    private readonly verifier: IHospitalVerifier,
  ) {}

  // `files` is a plain map { fieldName: storedFileName }. The controller builds it,
  // so this service does not depend on Multer.
  async register(body: Record<string, string>, files: Record<string, string>) {
    validateHospitalRegistration(body, files);

    const data = pickHospitalFields(body);
    const email = normalizeEmail(data.representativeEmail);

    // Login looks in users first, then hospitals. If a user already has this email,
    // the hospital could never log in, so the email must be free in BOTH collections.
    const [hospitalWithEmail, userWithEmail] = await Promise.all([
      this.hospitals.findByEmail(email),
      this.users.findByEmail(email),
    ]);
    if (hospitalWithEmail || userWithEmail) {
      throw new AppError(MESSAGES.HOSPITAL.EMAIL_EXISTS, HttpStatus.CONFLICT);
    }
    if (await this.hospitals.findByRegistrationNumber(data.registrationNumber)) {
      throw new AppError(MESSAGES.HOSPITAL.REG_EXISTS, HttpStatus.CONFLICT);
    }

    const newHospital: Partial<IHospital> = {
      ...data,
      ...files,
      representativeEmail: email,
      yearEstablished: Number(data.yearEstablished),
      accountType: data.accountType as IHospital['accountType'],
      password: await this.hasher.hash(body.password),
      verificationStatus: HospitalStatus.PENDING,
      isEmailVerified: false,
      isBlocked: false,
    };
    const hospital = await this.hospitals.create(newHospital);

    try {
      await this.otp.send(email, AccountType.HOSPITAL, OtpPurpose.REGISTRATION);
    } catch (error) {
      await this.hospitals.delete(String(hospital._id)); // roll back, nothing half-saved
      throw error;
    }

    // Check the public details on the internet in the background (no waiting)
    this.verifier.runInBackground(String(hospital._id));
    return HospitalMapper.toPublic(hospital);
  }

  // Verified hospitals for users: only approved ones, only basic public details
  async listApproved(query: HospitalQuery) {
    const limit = Math.min(Math.max(query.limit, 1), 30);
    const page = Math.max(query.page, 1);
    const result = await this.hospitals.findApprovedPage({ page, limit, search: query.search?.trim() });
    return { data: result.data.map((hospital) => HospitalMapper.toDirectory(hospital)), pagination: result.pagination };
  }

  // For the medical request form: every hospital a patient can choose
  listApprovedOptions() {
    return this.hospitals.findApprovedOptions();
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
}