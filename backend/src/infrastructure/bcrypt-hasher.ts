import bcrypt from 'bcryptjs';
import { IPasswordHasher } from '../interfaces/ports';

export default class BcryptPasswordHasher implements IPasswordHasher {
  constructor(private readonly _saltRounds: number) {} // from .env (BCRYPT_SALT_ROUNDS)

  hash(plain: string): Promise<string> {
    return bcrypt.hash(plain, this._saltRounds);
  }
  compare(plain: string, hashed: string): Promise<boolean> {
    return bcrypt.compare(plain, hashed);
  }
}