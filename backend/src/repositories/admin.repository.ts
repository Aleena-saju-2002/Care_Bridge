import { injectable } from 'tsyringe';
import { Types } from "mongoose";
import IUser from "../interfaces/models/user.interface";
import IAdminRepository, { IUserStats } from "../interfaces/repositories/admin.repository.interface";
import UserModel from "../models/user.model";
import BaseRepository from "./base.repository";

@injectable()
class AdminRepository
  extends BaseRepository<IUser>
  implements IAdminRepository
{
  constructor() {
    super(UserModel);
  }

  async getAllUsers(
    page: number,
    limit: number,
    search: string
  ): Promise<{ users: IUser[]; total: number }> {
    const filter = search.trim()
      ? {
          $or: [
            { name: { $regex: search.trim(), $options: "i" } },
            { email: { $regex: search.trim(), $options: "i" } },
          ],
        }
      : {};

    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      UserModel.find(filter)
        .select("-password")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean<IUser[]>(),
      UserModel.countDocuments(filter),
    ]);

    return { users, total };
  }

  async updateBlockStatus(userId: string, isBlocked: boolean): Promise<IUser | null> {
    if (!Types.ObjectId.isValid(userId)) return null;
    return UserModel.findByIdAndUpdate(userId, { isBlocked }, { returnDocument: "after", runValidators: true })
      .select("-password")
      .lean<IUser>();
  }

  // This method was missing: /api/admin/stats crashed with "getStats is not a function"
  async getStats(): Promise<IUserStats> {
    const [total, blocked] = await Promise.all([
      UserModel.countDocuments(),
      UserModel.countDocuments({ isBlocked: true }),
    ]);
    return { total, blocked, active: total - blocked };
  }
}

export default AdminRepository;