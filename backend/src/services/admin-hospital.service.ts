import { inject, injectable } from 'tsyringe';
import { TOKENS } from '../di/tokens';
import { IAdminHospitalService } from '../interfaces/services.interface';
import IHospitalRepository, { HospitalQuery } from '../interfaces/repositories/hospital.repository.interface';
import IHospital from '../interfaces/models/hospital.interface';
import { HospitalStatus, HttpStatus } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import AppError from '../errors/app.error';
import HospitalMapper from '../mappers/hospital.mapper';
import { IHospitalVerifier } from '../interfaces/verification.interface';
import { ISessionManager } from '../interfaces/ports';

// The document fields an admin is allowed to open
export const HOSPITAL_DOCUMENT_FIELDS = [
  'registrationCertificate',
  'license',
  'idProof',
  'addressProof',
  'bankProof',
  'nabhCertificate',
  'governmentCertificate',
] as const;
type HospitalDocumentField = (typeof HOSPITAL_DOCUMENT_FIELDS)[number];

// Admin side of hospital management: list, review, approve, reject, block.
@injectable()
export default class AdminHospitalService implements IAdminHospitalService {
  constructor(
    @inject(TOKENS.HospitalRepository) private readonly _hospitals: IHospitalRepository,
    @inject(TOKENS.HospitalVerifier) private readonly _verifier: IHospitalVerifier, // interface, not the class (DIP)
    @inject(TOKENS.SessionManager) private readonly _sessions: ISessionManager,
  ) {}

  async list(query: HospitalQuery) {
    const limit = Math.min(Math.max(query.limit, 1), 50); // cap page size
    const page = Math.max(query.page, 1);
    return this._hospitals.findPage({ ...query, page, limit, search: query.search?.trim() });
  }

  getStats() {
    return this._hospitals.getStats();
  }

  async getDetails(hospitalId: string) {
    return HospitalMapper.toAdmin(await this.requireHospital(hospitalId));
  }

  async approve(hospitalId: string, adminId: string): Promise<void> {
    const hospital = await this.requireHospital(hospitalId);
    if (!hospital.isEmailVerified) {
      throw new AppError(MESSAGES.HOSPITAL.EMAIL_UNVERIFIED, HttpStatus.BAD_REQUEST);
    }
    if (hospital.verificationStatus === HospitalStatus.APPROVED) {
      throw new AppError(MESSAGES.HOSPITAL.ALREADY_APPROVED, HttpStatus.CONFLICT);
    }
    await this._hospitals.updateVerification(hospitalId, HospitalStatus.APPROVED, '', adminId);
  }

  async reject(hospitalId: string, reason: string, adminId: string): Promise<void> {
    const cleanReason = reason.trim();
    if (!cleanReason) throw new AppError(MESSAGES.HOSPITAL.REASON_REQUIRED, HttpStatus.BAD_REQUEST);

    const hospital = await this.requireHospital(hospitalId);
    if (hospital.verificationStatus === HospitalStatus.REJECTED) {
      throw new AppError(MESSAGES.HOSPITAL.ALREADY_REJECTED, HttpStatus.CONFLICT);
    }
    await this._hospitals.updateVerification(hospitalId, HospitalStatus.REJECTED, cleanReason, adminId);
  }

  // A blocked hospital is logged out at once on every device and cannot log in again
  async setBlocked(hospitalId: string, isBlocked: boolean): Promise<void> {
    const updated = await this._hospitals.setBlocked(hospitalId, isBlocked);
    if (!updated) throw new AppError(MESSAGES.HOSPITAL.NOT_FOUND, HttpStatus.NOT_FOUND);
    if (isBlocked) await this._sessions.endAllSessions(hospitalId);
  }

  // Admin pressed "Re-run checks"
  async rerunVerification(hospitalId: string): Promise<void> {
    await this.requireHospital(hospitalId);
    this._verifier.runInBackground(hospitalId);
  }

  // Admin pressed "Use suggested value"
  applySuggestion(hospitalId: string, field: string, adminId: string): Promise<void> {
    return this._verifier.applySuggestion(hospitalId, field, adminId);
  }

  // Returns the stored file name of one document. The controller sends the file.
  async getDocumentFileName(hospitalId: string, field: string): Promise<string> {
    if (!HOSPITAL_DOCUMENT_FIELDS.includes(field as HospitalDocumentField)) {
      throw new AppError(MESSAGES.HOSPITAL.INVALID_DOCUMENT, HttpStatus.BAD_REQUEST);
    }
    const hospital = await this.requireHospital(hospitalId);
    const fileName = hospital[field as HospitalDocumentField];
    if (!fileName) throw new AppError(MESSAGES.HOSPITAL.DOCUMENT_NOT_FOUND, HttpStatus.NOT_FOUND);
    return fileName;
  }

  private async requireHospital(hospitalId: string): Promise<IHospital> {
    const hospital = await this._hospitals.findById(hospitalId);
    if (!hospital) throw new AppError(MESSAGES.HOSPITAL.NOT_FOUND, HttpStatus.NOT_FOUND);
    return hospital;
  }
}