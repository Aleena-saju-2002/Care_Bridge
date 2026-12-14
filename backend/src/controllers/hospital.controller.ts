import { inject, injectable } from 'tsyringe';
import { TOKENS } from '../di/tokens';
import { Request, Response } from 'express';
import { IHospitalService } from '../interfaces/services.interface';
import { MESSAGES } from '../constants/messages';
import { ResponseHandler } from '../utils/response';
import { requireUserId } from '../utils/validate';
import { readListQuery } from '../utils/list-query';
import { removeUploadedFiles, toFileMap, UploadedFiles } from '../middleware/upload.factory';

// Hospital list for users + the hospital's own actions. Admin actions are in admin-hospital.controller.ts.
@injectable()
export default class HospitalController {
  constructor(@inject(TOKENS.HospitalService) private readonly _hospitals: IHospitalService) {}

  register = async (req: Request, res: Response): Promise<void> => {
    const files = req.files as UploadedFiles;
    try {
      const hospital = await this._hospitals.register(req.body, toFileMap(files));
      ResponseHandler.created(res, MESSAGES.HOSPITAL.REGISTERED, { hospital });
    } catch (error) {
      await removeUploadedFiles(files); // registration failed: do not keep the uploaded files
      throw error;
    }
  };

  // GET /api/hospitals?page=1&limit=12&search=kochi
  listApproved = async (req: Request, res: Response): Promise<void> => {
    const result = await this._hospitals.listApproved(readListQuery(req.query, 12, 30));
    ResponseHandler.paginated(res, MESSAGES.HOSPITAL.DIRECTORY_FETCHED, result);
  };

  // GET /api/hospitals/options -> [{ _id, hospitalName, city, district }]
  listOptions = async (_req: Request, res: Response): Promise<void> => {
    const hospitals = await this._hospitals.listApprovedOptions();
    ResponseHandler.success(res, MESSAGES.HOSPITAL.DIRECTORY_FETCHED, hospitals);
  };

  getMyStatus = async (req: Request, res: Response): Promise<void> => {
    const status = await this._hospitals.getMyStatus(requireUserId(req));
    ResponseHandler.success(res, MESSAGES.HOSPITAL.STATUS_FETCHED, status);
  };
}