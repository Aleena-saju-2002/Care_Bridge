import { inject, injectable } from 'tsyringe';
import { TOKENS } from '../di/tokens';
import { Request, Response } from 'express';
import { IHospitalMedicalRequestService } from '../interfaces/services.interface';
import { MedicalRequestStatus } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import { MEDICAL_UPLOAD_DIR } from '../middleware/medical-upload.middleware';
import { ResponseHandler } from '../utils/response';
import { sendPrivateFile } from '../utils/send-private-file';
import { requireUserId } from '../utils/validate';

const M = MESSAGES.MEDICAL_REVIEW;

// For a hospital token, the user id IS the hospital id
@injectable()
export default class HospitalMedicalRequestController {
  constructor(@inject(TOKENS.HospitalMedicalRequestService) private readonly _service: IHospitalMedicalRequestService) {}

  list = async (req: Request, res: Response): Promise<void> => {
    const { page = '1', limit = '10', search, status } = req.query as Record<string, string | undefined>;
    const result = await this._service.list(requireUserId(req), {
      page: Number(page) || 1,
      limit: Number(limit) || 10,
      search,
      status: Object.values(MedicalRequestStatus).includes(status as MedicalRequestStatus) ? (status as MedicalRequestStatus) : undefined,
    });
    ResponseHandler.paginated(res, M.LIST_FETCHED, result);
  };

  stats = async (req: Request, res: Response): Promise<void> => {
    ResponseHandler.success(res, M.STATS_FETCHED, await this._service.stats(requireUserId(req)));
  };

  details = async (req: Request, res: Response): Promise<void> => {
    const request = await this._service.getDetails(requireUserId(req), String(req.params.requestId));
    ResponseHandler.success(res, M.DETAILS_FETCHED, request);
  };

  approve = async (req: Request, res: Response): Promise<void> => {
    await this._service.approve(requireUserId(req), String(req.params.requestId), req.body?.note);
    ResponseHandler.success(res, M.APPROVED);
  };

  reject = async (req: Request, res: Response): Promise<void> => {
    await this._service.reject(requireUserId(req), String(req.params.requestId), req.body?.reason);
    ResponseHandler.success(res, M.REJECTED);
  };

  document = async (req: Request, res: Response): Promise<void> => {
    const fileName = await this._service.getDocumentFileName(
      requireUserId(req), String(req.params.requestId), String(req.params.field),
    );
    sendPrivateFile(res, MEDICAL_UPLOAD_DIR, fileName, M.DOCUMENT_NOT_FOUND);
  };
}