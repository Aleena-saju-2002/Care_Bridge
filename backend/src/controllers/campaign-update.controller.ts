import { inject, injectable } from 'tsyringe';
import { TOKENS } from '../di/tokens';
import { Request, Response } from 'express';
import { ICampaignUpdateService } from '../interfaces/services.interface';
import { MESSAGES } from '../constants/messages';
import { CAMPAIGN_UPDATE_UPLOAD_DIR } from '../middleware/campaign-update-upload.middleware';
import { removeStoredFiles, removeUploadedFiles, UploadedFiles } from '../middleware/upload.factory';
import { ResponseHandler } from '../utils/response';
import { sendPrivateFile } from '../utils/send-private-file';
import { requireUserId } from '../utils/validate';
import { readListQuery } from '../utils/list-query';

const M = MESSAGES.CAMPAIGN_UPDATE;

@injectable()
export default class CampaignUpdateController {
  constructor(@inject(TOKENS.CampaignUpdateService) private readonly _service: ICampaignUpdateService) {}

  // POST /api/medical-requests/:requestId/updates   (multipart: message + photos[])
  post = async (req: Request, res: Response): Promise<void> => {
    const files = req.files as UploadedFiles;
    try {
      const photos = (files?.photos ?? []).map((file) => file.filename);
      const update = await this._service.post(requireUserId(req), String(req.params.requestId), req.body?.message, photos);
      ResponseHandler.created(res, M.POSTED, update);
    } catch (error) {
      await removeUploadedFiles(files); // failed: do not keep the photos
      throw error;
    }
  };

  // DELETE /api/medical-requests/:requestId/updates/:updateId
  remove = async (req: Request, res: Response): Promise<void> => {
    const photos = await this._service.remove(requireUserId(req), String(req.params.requestId), String(req.params.updateId));
    await removeStoredFiles(CAMPAIGN_UPDATE_UPLOAD_DIR, photos);
    ResponseHandler.success(res, M.DELETED);
  };

  // GET /api/campaigns/:campaignId/updates?page=1&limit=5
  list = async (req: Request, res: Response): Promise<void> => {
    const { page, limit } = readListQuery(req.query, 5, 20);
    const result = await this._service.list(String(req.params.campaignId), requireUserId(req), page, limit);
    ResponseHandler.paginated(res, M.LIST_FETCHED, result);
  };

  // PUT /api/campaigns/:campaignId/updates/:updateId/reaction   body: { reaction: "love" | null }
  react = async (req: Request, res: Response): Promise<void> => {
    const update = await this._service.react(
      String(req.params.campaignId), String(req.params.updateId), requireUserId(req), req.body?.reaction,
    );
    ResponseHandler.success(res, M.REACTION_SAVED, update);
  };

  // GET /api/campaigns/:campaignId/updates/:updateId/photos/:index
  photo = async (req: Request, res: Response): Promise<void> => {
    const fileName = await this._service.getPhotoFileName(
      String(req.params.campaignId), String(req.params.updateId), Number(req.params.index),
    );
    sendPrivateFile(res, CAMPAIGN_UPDATE_UPLOAD_DIR, fileName, M.PHOTO_NOT_FOUND);
  };
}