import { inject, injectable } from 'tsyringe';
import { TOKENS } from '../di/tokens';
import { Request, Response } from 'express';
import { ICampaignService } from '../interfaces/services.interface';
import { MESSAGES } from '../constants/messages';
import { CAMPAIGN_SORTS, URGENCY_LEVELS } from '../constants/campaign';
import { TREATMENT_TYPES } from '../validators/medical-request.validator';
import { MEDICAL_UPLOAD_DIR } from '../middleware/medical-upload.middleware';
import { ResponseHandler } from '../utils/response';
import { sendPrivateFile } from '../utils/send-private-file';
import { readEnum, readListQuery } from '../utils/list-query';

@injectable()
export default class CampaignController {
  constructor(@inject(TOKENS.CampaignService) private readonly _service: ICampaignService) {}

  // GET /api/campaigns?page=1&limit=12&search=heart&treatmentType=surgery&hospitalId=...&urgency=urgent&sort=ending
  list = async (req: Request, res: Response): Promise<void> => {
    const hospitalId = typeof req.query.hospitalId === 'string' && req.query.hospitalId ? req.query.hospitalId : undefined;
    const result = await this._service.list({
      ...readListQuery(req.query, 12, 30),
      treatmentType: readEnum(req.query.treatmentType, TREATMENT_TYPES),
      urgency: readEnum(req.query.urgency, URGENCY_LEVELS),
      sort: readEnum(req.query.sort, CAMPAIGN_SORTS),
      hospitalId,
    });
    ResponseHandler.paginated(res, MESSAGES.CAMPAIGN.LIST_FETCHED, result);
  };

  // GET /api/campaigns/emergency?page=1&limit=9
  emergency = async (req: Request, res: Response): Promise<void> => {
    const { page, limit } = readListQuery(req.query, 9, 30);
    const result = await this._service.listEmergency(page, limit);
    ResponseHandler.paginated(res, MESSAGES.CAMPAIGN.LIST_FETCHED, result);
  };

  details = async (req: Request, res: Response): Promise<void> => {
    const campaign = await this._service.getOne(String(req.params.campaignId));
    ResponseHandler.success(res, MESSAGES.CAMPAIGN.DETAILS_FETCHED, campaign);
  };

  photo = async (req: Request, res: Response): Promise<void> => {
    const fileName = await this._service.getPhotoFileName(String(req.params.campaignId));
    sendPrivateFile(res, MEDICAL_UPLOAD_DIR, fileName, MESSAGES.CAMPAIGN.NOT_FOUND);
  };
}