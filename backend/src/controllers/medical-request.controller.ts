import { inject, injectable } from 'tsyringe';
import { TOKENS } from '../di/tokens';
import { Request, Response } from 'express';
import { IMedicalRequestService } from '../interfaces/services.interface';
import { MESSAGES } from '../constants/messages';
import { removeUploadedFiles, toFileMap, UploadedFiles } from '../middleware/upload.factory';
import { ResponseHandler } from '../utils/response';
import { requireUserId } from '../utils/validate';

@injectable()
export default class MedicalRequestController {
  constructor(@inject(TOKENS.MedicalRequestService) private readonly _service: IMedicalRequestService) {}

  create = async (req: Request, res: Response): Promise<void> => {
    const files = req.files as UploadedFiles;
    try {
      const request = await this._service.create(requireUserId(req), req.body, toFileMap(files));
      ResponseHandler.created(res, MESSAGES.MEDICAL_REQUEST.SUBMITTED, request);
    } catch (error) {
      await removeUploadedFiles(files); // validation failed: do not keep the uploaded files
      throw error;
    }
  };

  listMine = async (req: Request, res: Response): Promise<void> => {
    const requests = await this._service.listMine(requireUserId(req));
    ResponseHandler.success(res, MESSAGES.MEDICAL_REQUEST.LIST_FETCHED, requests);
  };

  getMine = async (req: Request, res: Response): Promise<void> => {
    const request = await this._service.getMine(requireUserId(req), String(req.params.requestId));
    ResponseHandler.success(res, MESSAGES.MEDICAL_REQUEST.DETAILS_FETCHED, request);
  };

  editCampaign = async (req: Request, res: Response): Promise<void> => {
    const request = await this._service.editCampaign(requireUserId(req), String(req.params.requestId), req.body ?? {});
    ResponseHandler.success(res, MESSAGES.CAMPAIGN.EDITED, request);
  };

}