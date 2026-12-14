import { injectable } from 'tsyringe';
import IUser from "../interfaces/models/user.interface";
import IAdminRepository, { IUserStats } from "../interfaces/repositories/admin.repository.interface";
import UserModel from "../models/user.model";
import BaseRepository from "./base.repository";

const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Users, as the admin manages them. Paging and counting come from BaseRepository.
@injectable()
export default class AdminRepository extends BaseRepository<IUser> implements IAdminRepository {
  constructor() {
    super(UserModel);
  }

  async getAllUsers(page: number, limit: number, search: string): Promise<{ users: IUser[]; total: number }> {
    const text = search.trim();
    const pattern = new RegExp(escapeRegex(text), "i");
    const filter = text ? { $or: [{ name: pattern }, { email: pattern }] } : {};

    // select: the password hash never leaves the repository
    const result = await this.paginate(filter, { page, limit, select: "-password" });
    return { users: result.data, total: result.pagination.total };
  }

  updateBlockStatus(userId: string, isBlocked: boolean): Promise<IUser | null> {
    if (!this.isValidId(userId)) return Promise.resolve(null);
    return this._model
      .findByIdAndUpdate(userId, { isBlocked }, { returnDocument: "after", runValidators: true })
      .select("-password")
      .lean<IUser>()
      .exec();
  }

  async getStats(): Promise<IUserStats> {
    const [total, blocked] = await Promise.all([this.count(), this.count({ isBlocked: true })]);
    return { total, blocked, active: total - blocked };
  }
}