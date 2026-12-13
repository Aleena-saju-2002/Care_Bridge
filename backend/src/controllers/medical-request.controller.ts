import { inject, injectable } from 'tsyringe';
import { TOKENS } from '../di/tokens';
import { Request, Response } from 'express';
import { IMedicalRequestService } from '../interfaces/services.interface';
import { MESSAGES } from '../constants/messages';
import { removeUploadedFiles } from '../middleware/medical-upload.middleware';
import { ResponseHandler } from '../utils/response';
import { requireUserId } from '../utils/validate';

type UploadedFiles = Record<string, Express.Multer.File[]> | undefined;

@injectable()
export default class MedicalRequestController {
  constructor(@inject(TOKENS.MedicalRequestService) private readonly _service: IMedicalRequestService) {}

  // Multer files -> { fieldName: storedFileName }, so the service does not know about Multer
  private toFileMap(files: UploadedFiles): Record<string, string> {
    const map: Record<string, string> = {};
    for (const [field, list] of Object.entries(files ?? {})) {
      if (list[0]) map[field] = list[0].filename;
    }
    return map;
  }

  create = async (req: Request, res: Response): Promise<void> => {
    const files = req.files as UploadedFiles;
    try {
      const request = await this._service.create(requireUserId(req), req.body, this.toFileMap(files));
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
}