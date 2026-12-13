import { inject, injectable } from 'tsyringe';
import { TOKENS } from '../di/tokens';
import { IAdminService } from "../interfaces/services.interface";
import IAdminRepository, { IUserStats } from "../interfaces/repositories/admin.repository.interface";
import IUser from "../interfaces/models/user.interface";
import AppError from "../errors/app.error";
import { ISessionManager } from "../interfaces/ports";

@injectable()
class AdminService implements IAdminService {
  constructor(
    @inject(TOKENS.AdminRepository) private readonly _adminRepository: IAdminRepository,
    @inject(TOKENS.SessionManager) private readonly _sessions: ISessionManager,
  ) {}

  async getAllUsers(
    page: number,
    limit: number,
    search: string
  ): Promise<{ users: IUser[]; total: number }> {
    if (!Number.isInteger(page) || page < 1) {
      throw new AppError("Page must be a positive integer", 400);
    }
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      throw new AppError("Limit must be between 1 and 100", 400);
    }
    return this._adminRepository.getAllUsers(page, limit, search);
  }

  async getStats(): Promise<IUserStats> {
    return this._adminRepository.getStats();
  }

  async updateBlockStatus(
    userId: string,
    isBlocked: boolean,
    adminId: string
  ): Promise<IUser> {
    if (userId === adminId) {
      throw new AppError("You cannot block your own account", 400);
    }

    const user = await this._adminRepository.updateBlockStatus(userId, isBlocked);
    if (!user) throw new AppError("User not found", 404);
    if (isBlocked) await this._sessions.endAllSessions(userId); // logged out at once, on every device
    return user;
  }
}

export default AdminService;