import IUser from "../models/user.interface";

export interface IUserStats {
  total: number;
  blocked: number;
  active: number;
}

interface IAdminRepository {
  getAllUsers(
    page: number,
    limit: number,
    search: string
  ): Promise<{ users: IUser[]; total: number }>;

  updateBlockStatus(userId: string, isBlocked: boolean): Promise<IUser | null>;

  getStats(): Promise<IUserStats>;
}

export default IAdminRepository;