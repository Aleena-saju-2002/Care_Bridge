import jwt from 'jsonwebtoken';
import { ITokenService } from '../interfaces/ports';
import IAuthPayload from '../interfaces/auth/auth-payload.interface';
import { ACCESS_TOKEN_TTL_SECONDS, REFRESH_TOKEN_TTL_SECONDS } from '../constants/session';

export default class JwtTokenService implements ITokenService {
  constructor(private readonly _accessSecret: string, private readonly _refreshSecret: string) {}

  signAccess(p: IAuthPayload): string {
    // issuedAtMs: exact issue time, so a session that was ended can refuse older tokens precisely
    return jwt.sign({ userId: p.userId, role: p.role, issuedAtMs: Date.now() }, this._accessSecret, {
      expiresIn: ACCESS_TOKEN_TTL_SECONDS,
    });
  }
  signRefresh(p: IAuthPayload): string {
    return jwt.sign({ userId: p.userId, role: p.role }, this._refreshSecret, { expiresIn: REFRESH_TOKEN_TTL_SECONDS });
  }
  verifyAccess(token: string): IAuthPayload {
    return jwt.verify(token, this._accessSecret) as IAuthPayload;
  }
  verifyRefresh(token: string): IAuthPayload {
    return jwt.verify(token, this._refreshSecret) as IAuthPayload;
  }
}