import { inject, injectable } from 'tsyringe';
import { TOKENS } from '../di/tokens';
import { ICampaignService } from '../interfaces/services.interface';
import IMedicalRequestRepository, { CampaignQuery } from '../interfaces/repositories/medical-request.repository.interface';
import { HttpStatus } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import AppError from '../errors/app.error';
import MedicalRequestMapper from '../mappers/medical-request.mapper';

// Approved patients, for every logged-in user. Only basic, safe details (see MedicalRequestMapper.toCampaign).
@injectable()
export default class CampaignService implements ICampaignService {
  constructor(@inject(TOKENS.MedicalRequestRepository) private readonly _requests: IMedicalRequestRepository) {}

  async list(query: CampaignQuery) {
    const limit = Math.min(Math.max(query.limit, 1), 30);
    const page = Math.max(query.page, 1);
    const result = await this._requests.findApprovedPage({ ...query, page, limit, search: query.search?.trim() });
    return { data: result.data.map((r) => MedicalRequestMapper.toCampaign(r)), pagination: result.pagination };
  }

  async listEmergency(page: number, limit: number) {
    const result = await this._requests.findEmergencyPage({
      page: Math.max(page, 1),
      limit: Math.min(Math.max(limit, 1), 30),
    });
    return { data: result.data.map((r) => MedicalRequestMapper.toCampaign(r)), pagination: result.pagination };
  }

  async getOne(campaignId: string) {
    const request = await this._requests.findApprovedById(campaignId);
    if (!request) throw new AppError(MESSAGES.CAMPAIGN.NOT_FOUND, HttpStatus.NOT_FOUND);
    return MedicalRequestMapper.toCampaign(request);
  }

  // Only the patient photo of an APPROVED request; no other document is ever shown publicly
  async getPhotoFileName(campaignId: string): Promise<string> {
    const request = await this._requests.findApprovedById(campaignId);
    if (!request?.patientPhoto) throw new AppError(MESSAGES.CAMPAIGN.NOT_FOUND, HttpStatus.NOT_FOUND);
    return request.patientPhoto;
  }
}