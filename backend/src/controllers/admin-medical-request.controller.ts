import { inject, injectable } from 'tsyringe';
import { TOKENS } from '../di/tokens';
import { Request, Response } from 'express';
import { IAdminMedicalRequestService } from '../interfaces/services.interface';
import { MedicalRequestStatus } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import { MEDICAL_UPLOAD_DIR } from '../middleware/medical-upload.middleware';
import { ResponseHandler } from '../utils/response';
import { sendPrivateFile } from '../utils/send-private-file';
import { requireUserId } from '../utils/validate';

const M = MESSAGES.MEDICAL_REVIEW;

@injectable()
export default class AdminMedicalRequestController {
  constructor(@inject(TOKENS.AdminMedicalRequestService) private readonly _service: IAdminMedicalRequestService) {}

  list = async (req: Request, res: Response): Promise<void> => {
    const { page = '1', limit = '10', search, status } = req.query as Record<string, string | undefined>;
    const result = await this._service.list({
      page: Number(page) || 1,
      limit: Number(limit) || 10,
      search,
      status: Object.values(MedicalRequestStatus).includes(status as MedicalRequestStatus) ? (status as MedicalRequestStatus) : undefined,
    });
    ResponseHandler.paginated(res, M.LIST_FETCHED, result);
  };

  stats = async (_req: Request, res: Response): Promise<void> => {
    ResponseHandler.success(res, M.STATS_FETCHED, await this._service.stats());
  };

  details = async (req: Request, res: Response): Promise<void> => {
    const request = await this._service.getDetails(String(req.params.requestId));
    ResponseHandler.success(res, M.DETAILS_FETCHED, request);
  };

  approve = async (req: Request, res: Response): Promise<void> => {
    await this._service.approve(String(req.params.requestId), requireUserId(req), req.body?.note);
    ResponseHandler.success(res, M.ADMIN_APPROVED);
  };

  reject = async (req: Request, res: Response): Promise<void> => {
    await this._service.reject(String(req.params.requestId), requireUserId(req), req.body?.reason);
    ResponseHandler.success(res, M.ADMIN_REJECTED);
  };

  document = async (req: Request, res: Response): Promise<void> => {
    const fileName = await this._service.getDocumentFileName(String(req.params.requestId), String(req.params.field));
    sendPrivateFile(res, MEDICAL_UPLOAD_DIR, fileName, M.DOCUMENT_NOT_FOUND);
  };
}