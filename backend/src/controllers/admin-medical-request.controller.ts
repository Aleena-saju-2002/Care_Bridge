import { Request, Response } from 'express';
import AdminMedicalRequestService from '../services/admin-medical-request.service';
import { HttpStatus, MedicalRequestStatus } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import { MEDICAL_UPLOAD_DIR } from '../middleware/medical-upload.middleware';
import { successResponse } from '../utils/response';
import { sendPrivateFile } from '../utils/send-private-file';
import { requireUserId } from '../utils/validate';

const M = MESSAGES.MEDICAL_REVIEW;

export default class AdminMedicalRequestController {
  constructor(private readonly service: AdminMedicalRequestService) {}

  list = async (req: Request, res: Response): Promise<void> => {
    const { page = '1', limit = '10', search, status } = req.query as Record<string, string | undefined>;
    const result = await this.service.list({
      page: Number(page) || 1,
      limit: Number(limit) || 10,
      search,
      status: Object.values(MedicalRequestStatus).includes(status as MedicalRequestStatus) ? (status as MedicalRequestStatus) : undefined,
    });
    res.status(HttpStatus.OK).json({ ...successResponse(M.LIST_FETCHED, result.data), pagination: result.pagination });
  };

  stats = async (_req: Request, res: Response): Promise<void> => {
    res.status(HttpStatus.OK).json(successResponse(M.STATS_FETCHED, await this.service.stats()));
  };

  details = async (req: Request, res: Response): Promise<void> => {
    const request = await this.service.getDetails(String(req.params.requestId));
    res.status(HttpStatus.OK).json(successResponse(M.DETAILS_FETCHED, request));
  };

  approve = async (req: Request, res: Response): Promise<void> => {
    await this.service.approve(String(req.params.requestId), requireUserId(req), req.body?.note);
    res.status(HttpStatus.OK).json(successResponse(M.ADMIN_APPROVED));
  };

  reject = async (req: Request, res: Response): Promise<void> => {
    await this.service.reject(String(req.params.requestId), requireUserId(req), req.body?.reason);
    res.status(HttpStatus.OK).json(successResponse(M.ADMIN_REJECTED));
  };

  document = async (req: Request, res: Response): Promise<void> => {
    const fileName = await this.service.getDocumentFileName(String(req.params.requestId), String(req.params.field));
    sendPrivateFile(res, MEDICAL_UPLOAD_DIR, fileName, M.DOCUMENT_NOT_FOUND);
  };
}