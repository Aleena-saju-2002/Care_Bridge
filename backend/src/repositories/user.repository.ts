import { injectable } from 'tsyringe';
import IUserRepository from "../interfaces/repositories/user.repository.interface";
import IUser from "../interfaces/models/user.interface";
import UserModel from "../models/user.model";
import BaseRepository from "./base.repository";

const cleanEmail = (email: string) => email.trim().toLowerCase();

// findById, findAll, create, updateById, deleteById, count: inherited from BaseRepository
@injectable()
export default class UserRepository extends BaseRepository<IUser> implements IUserRepository {
  constructor() {
    super(UserModel);
  }

  findByEmail(email: string): Promise<IUser | null> {
    return this.findOne({ email: cleanEmail(email) });
  }

  createUser(userData: Omit<IUser, "_id" | "role" | "isBlocked">): Promise<IUser> {
    return this.create(userData);
  }

  // Google accounts are verified by Google, so isVerified is true at once
  createGoogleUser(name: string, email: string, passwordHash: string): Promise<IUser> {
    return this.create({ name, email: cleanEmail(email), password: passwordHash, isVerified: true });
  }

  async updateVerificationStatusById(id: string, isVerified: boolean): Promise<void> {
    await this.updateById(id, { isVerified });
  }

  async updatePasswordById(id: string, hashedPassword: string): Promise<void> {
    await this.updateById(id, { password: hashedPassword });
  }

  updateVerificationStatus(email: string, isVerified: boolean): Promise<IUser | null> {
    return this._model
      .findOneAndUpdate({ email: cleanEmail(email) }, { isVerified }, { returnDocument: "after" })
      .lean<IUser>()
      .exec();
  }

  async updatePassword(email: string, hashedPassword: string): Promise<void> {
    await this._model.updateOne({ email: cleanEmail(email) }, { password: hashedPassword }).exec();
  }
}