import { Request, Response } from 'express';
import CampaignService from '../services/campaign.service';
import { HttpStatus } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import { MEDICAL_UPLOAD_DIR } from '../middleware/medical-upload.middleware';
import { successResponse } from '../utils/response';
import { sendPrivateFile } from '../utils/send-private-file';

export default class CampaignController {
  constructor(private readonly service: CampaignService) {}

  // GET /api/campaigns?page=1&limit=12&search=heart
  list = async (req: Request, res: Response): Promise<void> => {
    const { page = '1', limit = '12', search } = req.query as Record<string, string | undefined>;
    const result = await this.service.list({ page: Number(page) || 1, limit: Number(limit) || 12, search });
    res.status(HttpStatus.OK).json({
      ...successResponse(MESSAGES.CAMPAIGN.LIST_FETCHED, result.data),
      pagination: result.pagination,
    });
  };

  details = async (req: Request, res: Response): Promise<void> => {
    const campaign = await this.service.getOne(String(req.params.campaignId));
    res.status(HttpStatus.OK).json(successResponse(MESSAGES.CAMPAIGN.DETAILS_FETCHED, campaign));
  };

  photo = async (req: Request, res: Response): Promise<void> => {
    const fileName = await this.service.getPhotoFileName(String(req.params.campaignId));
    sendPrivateFile(res, MEDICAL_UPLOAD_DIR, fileName, MESSAGES.CAMPAIGN.NOT_FOUND);
  };
}