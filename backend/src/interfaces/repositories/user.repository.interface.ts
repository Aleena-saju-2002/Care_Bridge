import IBaseRepository from "./base.repository.interface";
import IUser from "../models/user.interface";

interface IUserRepository extends IBaseRepository<IUser> {
  findByEmail(email: string): Promise<IUser | null>;

  createUser(
    userData: Omit<IUser, "_id" | "role" | "isBlocked">
  ): Promise<IUser>;

  createGoogleUser(name: string, email: string, passwordHash: string): Promise<IUser>;
updateVerificationStatusById(id: string, isVerified: boolean): Promise<void>;
updatePasswordById(id: string, hashedPassword: string): Promise<void>;
  
  updateVerificationStatus(
    email: string,
    isVerified: boolean
  ): Promise<IUser | null>;

  updatePassword(
    email: string,
    hashedPassword: string
  ): Promise<void>;
}

export default IUserRepository;