import { Request, Response } from 'express';
import MedicalRequestService from '../services/medical-request.service';
import { HttpStatus } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import { removeUploadedFiles } from '../middleware/medical-upload.middleware';
import { successResponse } from '../utils/response';
import { requireUserId } from '../utils/validate';

type UploadedFiles = Record<string, Express.Multer.File[]> | undefined;

export default class MedicalRequestController {
  constructor(private readonly service: MedicalRequestService) {}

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
      const request = await this.service.create(requireUserId(req), req.body, this.toFileMap(files));
      res.status(HttpStatus.CREATED).json(successResponse(MESSAGES.MEDICAL_REQUEST.SUBMITTED, request));
    } catch (error) {
      await removeUploadedFiles(files); // validation failed: do not keep the uploaded files
      throw error;
    }
  };

  listMine = async (req: Request, res: Response): Promise<void> => {
    const requests = await this.service.listMine(requireUserId(req));
    res.status(HttpStatus.OK).json(successResponse(MESSAGES.MEDICAL_REQUEST.LIST_FETCHED, requests));
  };

  getMine = async (req: Request, res: Response): Promise<void> => {
    const request = await this.service.getMine(requireUserId(req), String(req.params.requestId));
    res.status(HttpStatus.OK).json(successResponse(MESSAGES.MEDICAL_REQUEST.DETAILS_FETCHED, request));
  };
}