import { Request, Response } from 'express';
import HospitalService from '../services/hospital.service';
import { HttpStatus } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import { successResponse } from '../utils/response';
import { requireUserId } from '../utils/validate';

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

  getMyStatus = async (req: Request, res: Response): Promise<void> => {
    const status = await this.hospitals.getMyStatus(requireUserId(req));
    res.status(HttpStatus.OK).json(successResponse('OK', status));
  };

  adminList = async (_req: Request, res: Response): Promise<void> => {
    res.status(HttpStatus.OK).json(successResponse('OK', await this.hospitals.listForAdmin()));
  };

  approve = async (req: Request, res: Response): Promise<void> => {
    await this.hospitals.approve(String(req.params.hospitalId), requireUserId(req));
    res.status(HttpStatus.OK).json(successResponse(MESSAGES.HOSPITAL.APPROVED));
  };

  reject = async (req: Request, res: Response): Promise<void> => {
    await this.hospitals.reject(String(req.params.hospitalId), String(req.body.rejectionReason ?? ''), requireUserId(req));
    res.status(HttpStatus.OK).json(successResponse(MESSAGES.HOSPITAL.REJECTED));
  };
}