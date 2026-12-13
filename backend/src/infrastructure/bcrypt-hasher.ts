import { injectable } from 'tsyringe';
import bcrypt from 'bcryptjs';
import { IPasswordHasher } from '../interfaces/ports';

@injectable()
export default class BcryptPasswordHasher implements IPasswordHasher {
  hash(plain: string): Promise<string> {
    return bcrypt.hash(plain, 12);
  }
  compare(plain: string, hashed: string): Promise<boolean> {
    return bcrypt.compare(plain, hashed);
  }
}