import IBaseRepository from "./base.repository.interface";
import IUser from "../models/user.interface";

export interface IUserStats {
  total: number;
  blocked: number;
  active: number;
}

// The admin's view of the users collection (base methods come from IBaseRepository)
interface IAdminRepository extends IBaseRepository<IUser> {
  getAllUsers(page: number, limit: number, search: string): Promise<{ users: IUser[]; total: number }>;
  updateBlockStatus(userId: string, isBlocked: boolean): Promise<IUser | null>;
  getStats(): Promise<IUserStats>;
}

export default IAdminRepository;