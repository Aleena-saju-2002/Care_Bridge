import { inject, injectable } from 'tsyringe';
import { TOKENS } from '../di/tokens';
import { Request, Response } from 'express';
import { IAdminService } from '../interfaces/services.interface';
import { HttpStatus } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import AppError from '../errors/app.error';
import { ResponseHandler } from '../utils/response';
import { requireUserId } from '../utils/validate';
import { readListQuery } from '../utils/list-query';

@injectable()
export default class AdminController {
  constructor(@inject(TOKENS.AdminService) private readonly _admin: IAdminService) {}

  getAllUsers = async (req: Request, res: Response): Promise<void> => {
    const { page, limit, search } = readListQuery(req.query, 10, 100);
    const result = await this._admin.getAllUsers(page, limit, search ?? '');

    ResponseHandler.paginated(res, MESSAGES.USER.LIST_FETCHED, {
      data: result.users,
      pagination: { page, limit, total: result.total, totalPages: Math.ceil(result.total / limit) },
    });
  };

  getStats = async (_req: Request, res: Response): Promise<void> => {
    const stats = await this._admin.getStats();
    ResponseHandler.success(res, MESSAGES.USER.STATS_FETCHED, stats);
  };

  updateBlockStatus = async (req: Request, res: Response): Promise<void> => {
    const { isBlocked } = req.body;
    if (typeof isBlocked !== 'boolean') {
      throw new AppError(MESSAGES.COMMON.BLOCK_FLAG_INVALID, HttpStatus.BAD_REQUEST);
    }
    const user = await this._admin.updateBlockStatus(String(req.params.userId), isBlocked, requireUserId(req));
    ResponseHandler.success(res, isBlocked ? MESSAGES.USER.BLOCKED : MESSAGES.USER.UNBLOCKED, user);
  };
}