import jwt from 'jsonwebtoken';
import { ITokenService } from '../interfaces/ports';
import IAuthPayload from '../interfaces/auth/auth-payload.interface';

export default class JwtTokenService implements ITokenService {
  constructor(private readonly accessSecret: string, private readonly refreshSecret: string) {}

  signAccess(p: IAuthPayload): string {
    return jwt.sign({ userId: p.userId, role: p.role }, this.accessSecret, { expiresIn: '15m' });
  }
  signRefresh(p: IAuthPayload): string {
    return jwt.sign({ userId: p.userId, role: p.role }, this.refreshSecret, { expiresIn: '7d' });
  }
  verifyAccess(token: string): IAuthPayload {
    return jwt.verify(token, this.accessSecret) as IAuthPayload;
  }
  verifyRefresh(token: string): IAuthPayload {
    return jwt.verify(token, this.refreshSecret) as IAuthPayload;
  }
}