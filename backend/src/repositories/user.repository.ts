import { injectable } from 'tsyringe';
import IUserRepository from "../interfaces/repositories/user.repository.interface";
import IUser from "../interfaces/models/user.interface";
import UserModel from "../models/user.model";
import BaseRepository from "./base.repository";

@injectable()
class UserRepository
  extends BaseRepository<IUser>
  implements IUserRepository
{
  constructor() {
    super(UserModel);
  }

  // Find user by email
  async findByEmail(email: string): Promise<IUser | null> {
    return UserModel.findOne({
      email: email.trim().toLowerCase(),
    }).lean<IUser>();
  }

  // Create a normal user
  async createUser(
    userData: Omit<IUser, "_id" | "role" | "isBlocked">
  ): Promise<IUser> {
    const user = await UserModel.create(userData);
    return user.toObject() as IUser;
  }

  // Update email verification status
  async updateVerificationStatus(
    email: string,
    isVerified: boolean
  ): Promise<IUser | null> {
    return UserModel.findOneAndUpdate(
      { email: email.trim().toLowerCase() },
      { isVerified },
      { new: true }
    ).lean<IUser>();
  }

  // Create Google user
  async createGoogleUser(
    name: string,
    email: string,
    passwordHash: string
  ): Promise<IUser> {
    const user = await UserModel.create({
      name,
      email: email.trim().toLowerCase(),
      password: passwordHash,
      isVerified: true,
    });

    return user.toObject() as IUser;
  }

  // Update password
  async updatePassword(
    email: string,
    hashedPassword: string
  ): Promise<void> {
    await UserModel.findOneAndUpdate(
      { email: email.trim().toLowerCase() },
      { password: hashedPassword }
    );
  }

  async updateVerificationStatusById(id: string, isVerified: boolean): Promise<void> {
    await UserModel.findByIdAndUpdate(id, { isVerified });
  }

  async updatePasswordById(id: string, hashedPassword: string): Promise<void> {
    await UserModel.findByIdAndUpdate(id, { password: hashedPassword });
  }
}

export default UserRepository;