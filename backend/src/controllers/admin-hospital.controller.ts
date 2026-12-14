import { inject, injectable } from 'tsyringe';
import { TOKENS } from '../di/tokens';
import { Request, Response } from 'express';
import { IAdminHospitalService } from '../interfaces/services.interface';
import { HospitalStatus, HttpStatus } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import AppError from '../errors/app.error';
import { ResponseHandler } from '../utils/response';
import { requireUserId } from '../utils/validate';
import { readEnum, readListQuery } from '../utils/list-query';
import { sendPrivateFile } from '../utils/send-private-file';
import { HOSPITAL_UPLOAD_DIR } from '../middleware/hospital-upload.middleware';

@injectable()
export default class AdminHospitalController {
  constructor(@inject(TOKENS.AdminHospitalService) private readonly _service: IAdminHospitalService) {}

  list = async (req: Request, res: Response): Promise<void> => {
    const result = await this._service.list({
      ...readListQuery(req.query),
      status: readEnum(req.query.status, Object.values(HospitalStatus)),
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
    sendPrivateFile(res, HOSPITAL_UPLOAD_DIR, fileName, MESSAGES.HOSPITAL.DOCUMENT_NOT_FOUND);
  };
}