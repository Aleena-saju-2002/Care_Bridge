import { AccountType, Role } from '../../constants/enums';

export interface AuthAccount {
  id: string;
  email: string;
  passwordHash: string;
  role: Role;
  accountType: AccountType;
  isBlocked: boolean;
  isEmailVerified: boolean;
  profile: Record<string, unknown>;   // safe data for the frontend
}

export interface IAccountAdapter {
  readonly accountType: AccountType;
  findByEmail(email: string): Promise<AuthAccount | null>;
  findById(id: string): Promise<AuthAccount | null>;
  markEmailVerified(id: string): Promise<void>;
  updatePassword(id: string, passwordHash: string): Promise<void>;
}