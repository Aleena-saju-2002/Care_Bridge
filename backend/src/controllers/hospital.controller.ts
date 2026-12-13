import { inject, injectable } from 'tsyringe';
import { TOKENS } from '../di/tokens';
import { Request, Response } from 'express';
import { IHospitalService } from '../interfaces/services.interface';
import { MESSAGES } from '../constants/messages';
import { ResponseHandler } from '../utils/response';
import { requireUserId } from '../utils/validate';

// Hospital list for users + the hospital's own actions. Admin actions are in admin-hospital.controller.ts.
@injectable()
export default class HospitalController {
  constructor(@inject(TOKENS.HospitalService) private readonly _hospitals: IHospitalService) {}

  // Turns Multer files into a plain map so the service does not know about Multer
  private toFileMap(files: Record<string, Express.Multer.File[]> | undefined): Record<string, string> {
    const map: Record<string, string> = {};
    for (const [field, list] of Object.entries(files ?? {})) {
      if (list[0]) map[field] = list[0].filename;
    }
    return map;
  }

  register = async (req: Request, res: Response): Promise<void> => {
    const files = req.files as Record<string, Express.Multer.File[]> | undefined;
    const hospital = await this._hospitals.register(req.body, this.toFileMap(files));
    ResponseHandler.created(res, MESSAGES.HOSPITAL.REGISTERED, { hospital });
  };

  // GET /api/hospitals?page=1&limit=12&search=kochi
  listApproved = async (req: Request, res: Response): Promise<void> => {
    const { page = '1', limit = '12', search } = req.query as Record<string, string | undefined>;
    const result = await this._hospitals.listApproved({ page: Number(page) || 1, limit: Number(limit) || 12, search });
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