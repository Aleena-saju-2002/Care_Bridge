import { Request, Response } from 'express';
import HospitalService from '../services/hospital.service';
import { HttpStatus } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import { successResponse } from '../utils/response';
import { requireUserId } from '../utils/validate';

// Hospital list for users + the hospital's own actions. Admin actions are in admin-hospital.controller.ts.
export default class HospitalController {
  constructor(private readonly hospitals: HospitalService) {}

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
    const hospital = await this.hospitals.register(req.body, this.toFileMap(files));
    res.status(HttpStatus.CREATED).json(successResponse(MESSAGES.HOSPITAL.REGISTERED, { hospital }));
  };

  // GET /api/hospitals?page=1&limit=12&search=kochi
  listApproved = async (req: Request, res: Response): Promise<void> => {
    const { page = '1', limit = '12', search } = req.query as Record<string, string | undefined>;
    const result = await this.hospitals.listApproved({ page: Number(page) || 1, limit: Number(limit) || 12, search });
    res.status(HttpStatus.OK).json({
      ...successResponse(MESSAGES.HOSPITAL.DIRECTORY_FETCHED, result.data),
      pagination: result.pagination,
    });
  };

  // GET /api/hospitals/options -> [{ _id, hospitalName, city, district }]
  listOptions = async (_req: Request, res: Response): Promise<void> => {
    const hospitals = await this.hospitals.listApprovedOptions();
    res.status(HttpStatus.OK).json(successResponse(MESSAGES.HOSPITAL.DIRECTORY_FETCHED, hospitals));
  };

  getMyStatus = async (req: Request, res: Response): Promise<void> => {
    const status = await this.hospitals.getMyStatus(requireUserId(req));
    res.status(HttpStatus.OK).json(successResponse('OK', status));
  };
}