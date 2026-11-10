import { Request, Response } from 'express';
import AdminService from '../services/admin.service';
import { HttpStatus } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import AppError from '../errors/app.error';
import { successResponse } from '../utils/response';
import { requireUserId } from '../utils/validate';

export default class AdminController {
  constructor(private readonly admin: AdminService) {}

  getAllUsers = async (req: Request, res: Response): Promise<void> => {
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);
    const result = await this.admin.getAllUsers(page, limit, String(req.query.search ?? ''));

    res.status(HttpStatus.OK).json({
      ...successResponse('Users retrieved successfully', result.users),
      pagination: { page, limit, total: result.total, totalPages: Math.ceil(result.total / limit) },
    });
  };

  getStats = async (_req: Request, res: Response): Promise<void> => {
    const stats = await this.admin.getStats();
    res.status(HttpStatus.OK).json(successResponse('Stats retrieved successfully', stats));
  };

  updateBlockStatus = async (req: Request, res: Response): Promise<void> => {
    const { isBlocked } = req.body;
    if (typeof isBlocked !== 'boolean') {
      throw new AppError('isBlocked must be true or false', HttpStatus.BAD_REQUEST);
    }
    const user = await this.admin.updateBlockStatus(String(req.params.userId), isBlocked, requireUserId(req));
    res.status(HttpStatus.OK).json(successResponse(isBlocked ? MESSAGES.USER.BLOCKED : MESSAGES.USER.UNBLOCKED, user));
  };
}