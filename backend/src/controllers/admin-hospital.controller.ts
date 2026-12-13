import { inject, injectable } from 'tsyringe';
import { TOKENS } from '../di/tokens';
import path from 'path';
import { Request, Response } from 'express';
import { IAdminHospitalService } from '../interfaces/services.interface';
import { HospitalStatus, HttpStatus } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import AppError from '../errors/app.error';
import { ResponseHandler } from '../utils/response';
import { requireUserId } from '../utils/validate';

// Same folder the upload middleware saves hospital documents into
const HOSPITAL_UPLOAD_DIR = path.resolve(process.cwd(), 'private-uploads', 'hospitals');

@injectable()
export default class AdminHospitalController {
  constructor(@inject(TOKENS.AdminHospitalService) private readonly _service: IAdminHospitalService) {}

  list = async (req: Request, res: Response): Promise<void> => {
    const { page = '1', limit = '10', search, status } = req.query as Record<string, string | undefined>;
    const result = await this._service.list({
      page: Number(page) || 1,
      limit: Number(limit) || 10,
      search,
      status: Object.values(HospitalStatus).includes(status as HospitalStatus) ? (status as HospitalStatus) : undefined,
    });
    // Same response shape as the users list: { success, message, data, pagination }
    ResponseHandler.paginated(res, MESSAGES.HOSPITAL.LIST_FETCHED, result);
  };

  stats = async (_req: Request, res: Response): Promise<void> => {
    ResponseHandler.success(res, MESSAGES.HOSPITAL.STATS_FETCHED, await this._service.getStats());
  };

  details = async (req: Request, res: Response): Promise<void> => {
    const hospital = await this._service.getDetails(String(req.params.hospitalId));
    ResponseHandler.success(res, MESSAGES.HOSPITAL.DETAILS_FETCHED, hospital);
  };

  approve = async (req: Request, res: Response): Promise<void> => {
    await this._service.approve(String(req.params.hospitalId), requireUserId(req));
    ResponseHandler.success(res, MESSAGES.HOSPITAL.APPROVED);
  };

  reject = async (req: Request, res: Response): Promise<void> => {
    const reason = String(req.body?.rejectionReason ?? '');
    await this._service.reject(String(req.params.hospitalId), reason, requireUserId(req));
    ResponseHandler.success(res, MESSAGES.HOSPITAL.REJECTED);
  };

  setBlocked = async (req: Request, res: Response): Promise<void> => {
    const { isBlocked } = req.body ?? {};
    if (typeof isBlocked !== 'boolean') {
      throw new AppError(MESSAGES.HOSPITAL.IS_BLOCKED_BOOLEAN, HttpStatus.BAD_REQUEST);
    }
    await this._service.setBlocked(String(req.params.hospitalId), isBlocked);
    ResponseHandler.success(res, isBlocked ? MESSAGES.HOSPITAL.BLOCKED : MESSAGES.HOSPITAL.UNBLOCKED);
  };

  rerunVerification = async (req: Request, res: Response): Promise<void> => {
    await this._service.rerunVerification(String(req.params.hospitalId));
    ResponseHandler.success(res, MESSAGES.VERIFICATION.STARTED);
  };

  applySuggestion = async (req: Request, res: Response): Promise<void> => {
    const field = String(req.body?.field ?? '');
    await this._service.applySuggestion(String(req.params.hospitalId), field, requireUserId(req));
    ResponseHandler.success(res, MESSAGES.VERIFICATION.SUGGESTION_APPLIED);
  };

  // Uploaded documents are private, so they are only sent through this admin-only route
  document = async (req: Request, res: Response): Promise<void> => {
    const fileName = await this._service.getDocumentFileName(String(req.params.hospitalId), String(req.params.field));
    res.setHeader('Cache-Control', 'private, no-store');
    res.sendFile(path.join(HOSPITAL_UPLOAD_DIR, path.basename(fileName)), (error) => {
      if (error && !res.headersSent) {
        ResponseHandler.error(res, HttpStatus.NOT_FOUND, MESSAGES.HOSPITAL.DOCUMENT_NOT_FOUND);
      }
    });
  };
}