import { inject, injectable } from 'tsyringe';
import { TOKENS } from '../di/tokens';
import { ICampaignUpdateService } from '../interfaces/services.interface';
import IMedicalRequestRepository from '../interfaces/repositories/medical-request.repository.interface';
import ICampaignUpdateRepository from '../interfaces/repositories/campaign-update.repository.interface';
import IMedicalRequest from '../interfaces/models/medical-request.interface';
import { HttpStatus, MedicalRequestStatus } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import AppError from '../errors/app.error';
import CampaignUpdateMapper from '../mappers/campaign-update.mapper';
import { cleanUpdateMessage, parseReaction } from '../validators/campaign.validator';

const M = MESSAGES.CAMPAIGN_UPDATE;

// Patient updates (text + photos) on an approved campaign, and the donors' emoji reactions.
@injectable()
export default class CampaignUpdateService implements ICampaignUpdateService {
  constructor(
    @inject(TOKENS.MedicalRequestRepository) private readonly _requests: IMedicalRequestRepository,
    @inject(TOKENS.CampaignUpdateRepository) private readonly _updates: ICampaignUpdateRepository,
  ) {}

  // ---------- patient side ----------

  async post(patientId: string, requestId: string, message: unknown, photos: string[]) {
    await this.requireOwnApproved(patientId, requestId);
    const created = await this._updates.createUpdate({
      campaignId: requestId,
      authorId: patientId,
      message: cleanUpdateMessage(message),
      photos,
    });
    return CampaignUpdateMapper.toDTO(created);
  }

  async remove(patientId: string, requestId: string, updateId: string): Promise<string[]> {
    const request = await this._requests.findByIdForPatient(requestId, patientId);
    if (!request) throw new AppError(MESSAGES.MEDICAL_REQUEST.NOT_FOUND, HttpStatus.NOT_FOUND);
    const update = await this._updates.findByIdInCampaign(updateId, requestId);
    if (!update) throw new AppError(M.NOT_FOUND, HttpStatus.NOT_FOUND);
    await this._updates.deleteWithReactions(updateId);
    return update.photos;
  }

  // ---------- donor side ----------

  async list(campaignId: string, userId: string, page: number, limit: number) {
    await this.requireApprovedCampaign(campaignId);
    const result = await this._updates.findPageByCampaign(campaignId, page, limit);
    const summaries = await this._updates.reactionSummary(result.data.map((u) => String(u._id)), userId);
    return {
      data: result.data.map((u) => CampaignUpdateMapper.toDTO(u, summaries.get(String(u._id)))),
      pagination: result.pagination,
    };
  }

  async react(campaignId: string, updateId: string, userId: string, value: unknown) {
    await this.requireApprovedCampaign(campaignId);
    const update = await this._updates.findByIdInCampaign(updateId, campaignId);
    if (!update) throw new AppError(M.NOT_FOUND, HttpStatus.NOT_FOUND);

    await this._updates.setReaction(updateId, userId, parseReaction(value));
    const summaries = await this._updates.reactionSummary([updateId], userId);
    return CampaignUpdateMapper.toDTO(update, summaries.get(updateId));
  }

  async getPhotoFileName(campaignId: string, updateId: string, index: number): Promise<string> {
    await this.requireApprovedCampaign(campaignId);
    const update = await this._updates.findByIdInCampaign(updateId, campaignId);
    const fileName = Number.isInteger(index) ? update?.photos[index] : undefined;
    if (!fileName) throw new AppError(M.PHOTO_NOT_FOUND, HttpStatus.NOT_FOUND);
    return fileName;
  }

  // ---------- helpers ----------

  private async requireApprovedCampaign(campaignId: string): Promise<IMedicalRequest> {
    const request = await this._requests.findApprovedById(campaignId);
    if (!request) throw new AppError(MESSAGES.CAMPAIGN.NOT_FOUND, HttpStatus.NOT_FOUND);
    return request;
  }

  private async requireOwnApproved(patientId: string, requestId: string): Promise<void> {
    const request = await this._requests.findByIdForPatient(requestId, patientId);
    if (!request) throw new AppError(MESSAGES.MEDICAL_REQUEST.NOT_FOUND, HttpStatus.NOT_FOUND);
    if (request.status !== MedicalRequestStatus.APPROVED) throw new AppError(M.NOT_APPROVED, HttpStatus.FORBIDDEN);
  }
}