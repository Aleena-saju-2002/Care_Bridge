import { inject, injectable } from 'tsyringe';
import { TOKENS } from '../di/tokens';
import { AuthAccount, IAccountAdapter } from '../interfaces/auth/account.interface';
import IUserRepository from '../interfaces/repositories/user.repository.interface';
import IHospitalRepository from '../interfaces/repositories/hospital.repository.interface';
import IUser from '../interfaces/models/user.interface';
import IHospital from '../interfaces/models/hospital.interface';
import UserMapper from '../mappers/user.mapper';
import HospitalMapper from '../mappers/hospital.mapper';
import { AccountType, Role } from '../constants/enums';

@injectable()
export class UserAccountAdapter implements IAccountAdapter {
  readonly accountType = AccountType.USER;
  constructor(@inject(TOKENS.UserRepository) private readonly _users: IUserRepository) {}

  async findByEmail(email: string): Promise<AuthAccount | null> {
    const user = await this._users.findByEmail(email);
    return user ? this.toAccount(user) : null;
  }
  async findById(id: string): Promise<AuthAccount | null> {
    const user = await this._users.findById(id);
    return user ? this.toAccount(user) : null;
  }
  async markEmailVerified(id: string): Promise<void> {
    await this._users.updateVerificationStatusById(id, true);
  }
  async updatePassword(id: string, passwordHash: string): Promise<void> {
    await this._users.updatePasswordById(id, passwordHash);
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

@injectable()
export class HospitalAccountAdapter implements IAccountAdapter {
  readonly accountType = AccountType.HOSPITAL;
  constructor(@inject(TOKENS.HospitalRepository) private readonly _hospitals: IHospitalRepository) {}

  async findByEmail(email: string): Promise<AuthAccount | null> {
    const h = await this._hospitals.findByEmailWithPassword(email);
    return h ? this.toAccount(h) : null;
  }
  async findById(id: string): Promise<AuthAccount | null> {
    const h = await this._hospitals.findById(id);
    return h ? this.toAccount(h) : null;
  }
  async markEmailVerified(id: string): Promise<void> {
    await this._hospitals.markEmailVerified(id);
  }
  async updatePassword(id: string, passwordHash: string): Promise<void> {
    await this._hospitals.updatePassword(id, passwordHash);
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