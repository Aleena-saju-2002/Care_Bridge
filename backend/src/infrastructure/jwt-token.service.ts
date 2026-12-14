import jwt from 'jsonwebtoken';
import { ITokenService } from '../interfaces/ports';
import IAuthPayload from '../interfaces/auth/auth-payload.interface';
import { AuthSettings } from '../interfaces/settings.interface';

export default class JwtTokenService implements ITokenService {
  constructor(
    private readonly _accessSecret: string,
    private readonly _refreshSecret: string,
    private readonly _settings: AuthSettings, // lifetimes come from .env
  ) {}

  signAccess(p: IAuthPayload): string {
    // issuedAtMs: exact issue time, so a session that was ended can refuse older tokens precisely
    return jwt.sign({ userId: p.userId, role: p.role, issuedAtMs: Date.now() }, this._accessSecret, {
      expiresIn: this._settings.accessTokenTtlSeconds,
    });
  }
  signRefresh(p: IAuthPayload): string {
    return jwt.sign({ userId: p.userId, role: p.role }, this._refreshSecret, {
      expiresIn: this._settings.refreshTokenTtlSeconds,
    });
  }
  verifyAccess(token: string): IAuthPayload {
    return jwt.verify(token, this._accessSecret) as IAuthPayload;
  }
  verifyRefresh(token: string): IAuthPayload {
    return jwt.verify(token, this._refreshSecret) as IAuthPayload;
  }
}