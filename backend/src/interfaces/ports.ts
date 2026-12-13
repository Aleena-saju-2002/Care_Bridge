import { AccountType, OtpPurpose } from '../constants/enums';
import IAuthPayload from './auth/auth-payload.interface';

export interface IPasswordHasher {
  hash(plain: string): Promise<string>;
  compare(plain: string, hashed: string): Promise<boolean>;
}

export interface ITokenService {
  signAccess(payload: IAuthPayload): string;
  signRefresh(payload: IAuthPayload): string;
  verifyAccess(token: string): IAuthPayload;
  verifyRefresh(token: string): IAuthPayload;
}

export interface IKeyValueStore {
  set(key: string, value: string, ttlSeconds: number): Promise<void>;
  get(key: string): Promise<string | null>;
  del(key: string): Promise<void>;
}

export interface IEmailService {
  sendOtp(to: string, otp: string, purpose: OtpPurpose, accountType: AccountType, expiryMinutes: number): Promise<void>;
}

export interface IGoogleVerifier {
  verify(idToken: string): Promise<{ email: string; name: string }>;
}

export interface IOtpService {
  readonly resendAfterSeconds: number;
  send(email: string, type: AccountType, purpose: OtpPurpose): Promise<void>;
  verify(email: string, type: AccountType, purpose: OtpPurpose, otp: string): Promise<void>;
  allowPasswordReset(email: string, type: AccountType): Promise<void>;
  consumePasswordReset(email: string, type: AccountType): Promise<void>;
}

// Ends a user's sessions on every device (logout, password reset, account blocked)
export interface ISessionManager {
  endAllSessions(userId: string): Promise<void>;
  // true if this access token was issued before the user's sessions were ended
  isTokenRevoked(userId: string, issuedAtMs: number): Promise<boolean>;
}

// Logging, without knowing which library writes the logs (winston today)
export interface ILogger {
  debug(message: string, meta?: Record<string, unknown>): void;
  info(message: string, meta?: Record<string, unknown>): void;
  http(message: string, meta?: Record<string, unknown>): void; // one line per API request
  warn(message: string, meta?: Record<string, unknown>): void;
  error(message: string, meta?: Record<string, unknown>): void;
}