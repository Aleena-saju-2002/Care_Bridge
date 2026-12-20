import { inject, injectable } from 'tsyringe';
import { TOKENS } from '../di/tokens';
import { IAdminMedicalRequestService } from '../interfaces/services.interface';
import IMedicalRequestRepository, {
  MedicalRequestQuery,
} from '../interfaces/repositories/medical-request.repository.interface';
import IMedicalRequest from '../interfaces/models/medical-request.interface';
import { HttpStatus, MedicalRequestStatus } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import AppError from '../errors/app.error';
import MedicalRequestMapper from '../mappers/medical-request.mapper';
import { cleanNote, requireDocumentField, requireReason } from '../validators/medical-review.validator';
import { IMedicalDocumentVerifier } from '../interfaces/ai.interface';



const M = MESSAGES.MEDICAL_REVIEW;

// Admin side ("Patient management"): every request from every hospital.
// The admin can approve or reject any request, also one the hospital already decided
// (for example to stop a fraud case). A rejection always needs a reason.
@injectable()
export default class AdminMedicalRequestService implements IAdminMedicalRequestService {
  constructor(
    @inject(TOKENS.MedicalRequestRepository) private readonly _requests: IMedicalRequestRepository,
    @inject(TOKENS.MedicalDocumentVerifier) private readonly _aiVerifier: IMedicalDocumentVerifier,
  ) {}


  async list(query: Omit<MedicalRequestQuery, 'hospitalId'>) {
    const limit = Math.min(Math.max(query.limit, 1), 50);
    const page = Math.max(query.page, 1);
    const result = await this._requests.findPage({ ...query, page, limit, search: query.search?.trim() });
    return { data: result.data.map((r) => MedicalRequestMapper.toReviewListItem(r)), pagination: result.pagination };
  }

  stats() {
    return this._requests.countByStatus(); // no hospital id = all hospitals
  }

  async getDetails(requestId: string) {
    return MedicalRequestMapper.toReviewDetail(await this.requireRequest(requestId));
  }

  async approve(requestId: string, adminId: string, note: unknown): Promise<void> {
    const updated = await this._requests.recordAdminReview(requestId, {
      status: MedicalRequestStatus.APPROVED,
      decision: 'approved',
      note: cleanNote(note),
      reviewedBy: adminId,
    });
    if (!updated) await this.explainWhyNotUpdated(requestId, M.ALREADY_APPROVED);
  }

  async reject(requestId: string, adminId: string, reason: unknown): Promise<void> {
    const text = requireReason(reason);
    const updated = await this._requests.recordAdminReview(requestId, {
      status: MedicalRequestStatus.REJECTED,
      decision: 'rejected',
      note: text,
      reviewedBy: adminId,
      rejectionReason: text,
    });
    if (!updated) await this.explainWhyNotUpdated(requestId, M.ALREADY_REJECTED);
  }

  async getDocumentFileName(requestId: string, field: string): Promise<string> {
    const documentField = requireDocumentField(field);
    const fileName = (await this.requireRequest(requestId))[documentField];
    if (!fileName) throw new AppError(M.DOCUMENT_NOT_FOUND, HttpStatus.NOT_FOUND);
    return fileName;
  }

   // "Re-run AI check" (the admin can check any request)
  async rerunAiVerification(requestId: string): Promise<void> {
    await this.requireRequest(requestId);
    await this._aiVerifier.rerun(requestId);
  }

  private async requireRequest(requestId: string): Promise<IMedicalRequest> {
    const request = await this._requests.findById(requestId);
    if (!request) throw new AppError(MESSAGES.MEDICAL_REQUEST.NOT_FOUND, HttpStatus.NOT_FOUND);
    return request;
  }

  // Nothing changed: the request does not exist (404) or already has that status (409)
  private async explainWhyNotUpdated(requestId: string, alreadyMessage: string): Promise<never> {
    await this.requireRequest(requestId);
    throw new AppError(alreadyMessage, HttpStatus.CONFLICT);
  }
}