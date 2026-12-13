import { inject, injectable } from 'tsyringe';
import { TOKENS } from '../di/tokens';
import { Request, Response } from 'express';
import { ICampaignService } from '../interfaces/services.interface';
import { MESSAGES } from '../constants/messages';
import { MEDICAL_UPLOAD_DIR } from '../middleware/medical-upload.middleware';
import { ResponseHandler } from '../utils/response';
import { sendPrivateFile } from '../utils/send-private-file';

@injectable()
export default class CampaignController {
  constructor(@inject(TOKENS.CampaignService) private readonly _service: ICampaignService) {}

  // GET /api/campaigns?page=1&limit=12&search=heart
  list = async (req: Request, res: Response): Promise<void> => {
    const { page = '1', limit = '12', search } = req.query as Record<string, string | undefined>;
    const result = await this._service.list({ page: Number(page) || 1, limit: Number(limit) || 12, search });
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