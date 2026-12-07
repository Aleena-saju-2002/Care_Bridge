import path from 'path';
import { Request, Response } from 'express';
import AdminHospitalService from '../services/admin-hospital.service';
import { HospitalStatus, HttpStatus } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import AppError from '../errors/app.error';
import { errorResponse, successResponse } from '../utils/response';
import { requireUserId } from '../utils/validate';

// Same folder the upload middleware saves hospital documents into
const HOSPITAL_UPLOAD_DIR = path.resolve(process.cwd(), 'private-uploads', 'hospitals');

export default class AdminHospitalController {
  constructor(private readonly service: AdminHospitalService) {}

  list = async (req: Request, res: Response): Promise<void> => {
    const { page = '1', limit = '10', search, status } = req.query as Record<string, string | undefined>;
    const result = await this.service.list({
      page: Number(page) || 1,
      limit: Number(limit) || 10,
      search,
      status: Object.values(HospitalStatus).includes(status as HospitalStatus) ? (status as HospitalStatus) : undefined,
    });
    // Same response shape as the users list: { success, message, data, pagination }
    res.status(HttpStatus.OK).json({
      ...successResponse(MESSAGES.HOSPITAL.LIST_FETCHED, result.data),
      pagination: result.pagination,
    });
  };

  stats = async (_req: Request, res: Response): Promise<void> => {
    res.status(HttpStatus.OK).json(successResponse(MESSAGES.HOSPITAL.STATS_FETCHED, await this.service.getStats()));
  };

  details = async (req: Request, res: Response): Promise<void> => {
    const hospital = await this.service.getDetails(String(req.params.hospitalId));
    res.status(HttpStatus.OK).json(successResponse(MESSAGES.HOSPITAL.DETAILS_FETCHED, hospital));
  };

  approve = async (req: Request, res: Response): Promise<void> => {
    await this.service.approve(String(req.params.hospitalId), requireUserId(req));
    res.status(HttpStatus.OK).json(successResponse(MESSAGES.HOSPITAL.APPROVED));
  };

  reject = async (req: Request, res: Response): Promise<void> => {
    const reason = String(req.body?.rejectionReason ?? '');
    await this.service.reject(String(req.params.hospitalId), reason, requireUserId(req));
    res.status(HttpStatus.OK).json(successResponse(MESSAGES.HOSPITAL.REJECTED));
  };

  setBlocked = async (req: Request, res: Response): Promise<void> => {
    const { isBlocked } = req.body ?? {};
    if (typeof isBlocked !== 'boolean') {
      throw new AppError(MESSAGES.HOSPITAL.IS_BLOCKED_BOOLEAN, HttpStatus.BAD_REQUEST);
    }
    await this.service.setBlocked(String(req.params.hospitalId), isBlocked);
    res.status(HttpStatus.OK).json(successResponse(isBlocked ? MESSAGES.HOSPITAL.BLOCKED : MESSAGES.HOSPITAL.UNBLOCKED));
  };

  rerunVerification = async (req: Request, res: Response): Promise<void> => {
    await this.service.rerunVerification(String(req.params.hospitalId));
    res.status(HttpStatus.OK).json(successResponse(MESSAGES.VERIFICATION.STARTED));
  };

  applySuggestion = async (req: Request, res: Response): Promise<void> => {
    const field = String(req.body?.field ?? '');
    await this.service.applySuggestion(String(req.params.hospitalId), field, requireUserId(req));
    res.status(HttpStatus.OK).json(successResponse(MESSAGES.VERIFICATION.SUGGESTION_APPLIED));
  };

  // Uploaded documents are private, so they are only sent through this admin-only route
  document = async (req: Request, res: Response): Promise<void> => {
    const fileName = await this.service.getDocumentFileName(String(req.params.hospitalId), String(req.params.field));
    res.setHeader('Cache-Control', 'private, no-store');
    res.sendFile(path.join(HOSPITAL_UPLOAD_DIR, path.basename(fileName)), (error) => {
      if (error && !res.headersSent) {
        res.status(HttpStatus.NOT_FOUND).json(errorResponse(MESSAGES.HOSPITAL.DOCUMENT_NOT_FOUND));
      }
    });
  };
}