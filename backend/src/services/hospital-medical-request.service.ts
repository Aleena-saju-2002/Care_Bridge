import { inject, injectable } from 'tsyringe';
import { TOKENS } from '../di/tokens';
import { IHospitalMedicalRequestService } from '../interfaces/services.interface';
import IMedicalRequestRepository, {
  MedicalRequestQuery,
} from '../interfaces/repositories/medical-request.repository.interface';
import IHospitalRepository from '../interfaces/repositories/hospital.repository.interface';
import IMedicalRequest from '../interfaces/models/medical-request.interface';
import { HospitalStatus, HttpStatus, MedicalRequestStatus } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import AppError from '../errors/app.error';
import MedicalRequestMapper from '../mappers/medical-request.mapper';
import { cleanNote, requireDocumentField, requireReason } from '../validators/medical-review.validator';
import { IMedicalDocumentVerifier } from '../interfaces/ai.interface';



// Hospital side: see the requests sent to this hospital, check them, approve or reject.
// The hospital's decision is final: approved requests can be published as campaigns.
@injectable()
export default class HospitalMedicalRequestService implements IHospitalMedicalRequestService {
  constructor(
    @inject(TOKENS.MedicalRequestRepository) private readonly _requests: IMedicalRequestRepository,
        @inject(TOKENS.HospitalRepository) private readonly _hospitals: IHospitalRepository,
    @inject(TOKENS.MedicalDocumentVerifier) private readonly _aiVerifier: IMedicalDocumentVerifier,
  ) {}




  async list(hospitalId: string, query: Omit<MedicalRequestQuery, 'hospitalId'>) {
    await this.requireActiveHospital(hospitalId);
    const limit = Math.min(Math.max(query.limit, 1), 50);
    const page = Math.max(query.page, 1);
    const result = await this._requests.findPage({ ...query, page, limit, hospitalId, search: query.search?.trim() });
    return { data: result.data.map((r) => MedicalRequestMapper.toReviewListItem(r)), pagination: result.pagination };
  }

  async stats(hospitalId: string) {
    await this.requireActiveHospital(hospitalId);
    return this._requests.countByStatus(hospitalId);
  }

  async getDetails(hospitalId: string, requestId: string) {
    await this.requireActiveHospital(hospitalId);
    return MedicalRequestMapper.toReviewDetail(await this.requireRequest(hospitalId, requestId));
  }

  async approve(hospitalId: string, requestId: string, note: unknown) {
    await this.requireActiveHospital(hospitalId);
    const updated = await this._requests.recordHospitalReview(requestId, hospitalId, {
      status: MedicalRequestStatus.APPROVED,
      decision: 'approved',
      note: cleanNote(note),
      reviewedBy: hospitalId,
    });
    if (!updated) await this.explainWhyNotUpdated(hospitalId, requestId);
  }

  async reject(hospitalId: string, requestId: string, reason: unknown) {
    await this.requireActiveHospital(hospitalId);
    const text = requireReason(reason);
    const updated = await this._requests.recordHospitalReview(requestId, hospitalId, {
      status: MedicalRequestStatus.REJECTED,
      decision: 'rejected',
      note: text,
      reviewedBy: hospitalId,
      rejectionReason: text,
    });
    if (!updated) await this.explainWhyNotUpdated(hospitalId, requestId);
  }

  async getDocumentFileName(hospitalId: string, requestId: string, field: string): Promise<string> {
    await this.requireActiveHospital(hospitalId);
    const documentField = requireDocumentField(field);
    const fileName = (await this.requireRequest(hospitalId, requestId))[documentField];
    if (!fileName) throw new AppError(MESSAGES.MEDICAL_REVIEW.DOCUMENT_NOT_FOUND, HttpStatus.NOT_FOUND);
    return fileName;
  }

  // "Re-run AI check": only for a request sent to THIS hospital
  async rerunAiVerification(hospitalId: string, requestId: string): Promise<void> {
    await this.requireActiveHospital(hospitalId);
    await this.requireRequest(hospitalId, requestId);
    await this._aiVerifier.rerun(requestId);
  }


  // Only a hospital the admin approved (and did not block) can review patients
  private async requireActiveHospital(hospitalId: string): Promise<void> {
    const hospital = await this._hospitals.findById(hospitalId);
    if (!hospital || hospital.verificationStatus !== HospitalStatus.APPROVED || hospital.isBlocked) {
      throw new AppError(MESSAGES.MEDICAL_REVIEW.HOSPITAL_NOT_ACTIVE, HttpStatus.FORBIDDEN);
    }
  }

  private async requireRequest(hospitalId: string, requestId: string): Promise<IMedicalRequest> {
    const request = await this._requests.findByIdForHospital(requestId, hospitalId);
    if (!request) throw new AppError(MESSAGES.MEDICAL_REQUEST.NOT_FOUND, HttpStatus.NOT_FOUND);
    return request;
  }

  // The update did nothing: either the request is not this hospital's, or it was already reviewed
  private async explainWhyNotUpdated(hospitalId: string, requestId: string): Promise<never> {
    await this.requireRequest(hospitalId, requestId);
    throw new AppError(MESSAGES.MEDICAL_REVIEW.ALREADY_REVIEWED, HttpStatus.CONFLICT);
  }
}