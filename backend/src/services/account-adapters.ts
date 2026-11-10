import { AuthAccount, IAccountAdapter } from '../interfaces/auth/account.interface';
import IUserRepository from '../interfaces/repositories/user.repository.interface';
import IHospitalRepository from '../interfaces/repositories/hospital.repository.interface';
import IUser from '../interfaces/models/user.interface';
import IHospital from '../interfaces/models/hospital.interface';
import UserMapper from '../mappers/user.mapper';
import HospitalMapper from '../mappers/hospital.mapper';
import { AccountType, Role } from '../constants/enums';

export class UserAccountAdapter implements IAccountAdapter {
  readonly accountType = AccountType.USER;
  constructor(private readonly users: IUserRepository) {}

  async findByEmail(email: string): Promise<AuthAccount | null> {
    const user = await this.users.findByEmail(email);
    return user ? this.toAccount(user) : null;
  }
  async findById(id: string): Promise<AuthAccount | null> {
    const user = await this.users.findById(id);
    return user ? this.toAccount(user) : null;
  }
  async markEmailVerified(id: string): Promise<void> {
    await this.users.updateVerificationStatusById(id, true);
  }
  async updatePassword(id: string, passwordHash: string): Promise<void> {
    await this.users.updatePasswordById(id, passwordHash);
  }
  private toAccount(user: IUser): AuthAccount {
    return {
      id: user._id.toString(),
      email: user.email,
      passwordHash: user.password,
      role: user.role as Role,
      accountType: AccountType.USER,
      isBlocked: user.isBlocked,
      isEmailVerified: user.isVerified,
      profile: UserMapper.toSafeUser(user),
    };
  }
}

export class HospitalAccountAdapter implements IAccountAdapter {
  readonly accountType = AccountType.HOSPITAL;
  constructor(private readonly hospitals: IHospitalRepository) {}

  async findByEmail(email: string): Promise<AuthAccount | null> {
    const h = await this.hospitals.findByEmailWithPassword(email);
    return h ? this.toAccount(h) : null;
  }
  async findById(id: string): Promise<AuthAccount | null> {
    const h = await this.hospitals.findById(id);
    return h ? this.toAccount(h) : null;
  }
  async markEmailVerified(id: string): Promise<void> {
    await this.hospitals.markEmailVerified(id);
  }
  async updatePassword(id: string, passwordHash: string): Promise<void> {
    await this.hospitals.updatePassword(id, passwordHash);
  }
  private toAccount(h: IHospital): AuthAccount {
    return {
      id: h._id.toString(),
      email: h.representativeEmail,
      passwordHash: h.password,
      role: Role.HOSPITAL,
      accountType: AccountType.HOSPITAL,
      isBlocked: h.isBlocked,
      isEmailVerified: h.isEmailVerified,
      profile: { ...HospitalMapper.toPublic(h), role: Role.HOSPITAL },
    };
  }
}