import { createHash, randomUUID } from 'crypto';
import { AccountType, HttpStatus, OtpPurpose, Role } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import { AuthAccount, IAccountAdapter } from '../interfaces/auth/account.interface';
import IAuthPayload from '../interfaces/auth/auth-payload.interface';
import IUserRepository from '../interfaces/repositories/user.repository.interface';
import { IGoogleVerifier, IKeyValueStore, IOtpService, IPasswordHasher, ITokenService } from '../interfaces/ports';
import AppError from '../errors/app.error';
import { MIN_PASSWORD_LENGTH } from '../validators/hospital.validator';
import { normalizeEmail } from '../utils/validate';
import logger from '../utils/logger';

const REFRESH_TTL_SECONDS = 7 * 24 * 60 * 60;
const sha256 = (value: string): string => createHash('sha256').update(value).digest('hex');

export default class AuthService {
  constructor(
    private readonly adapters: IAccountAdapter[],
    private readonly users: IUserRepository,
    private readonly hasher: IPasswordHasher,
    private readonly tokens: ITokenService,
    private readonly otp: IOtpService,
    private readonly store: IKeyValueStore,
    private readonly google: IGoogleVerifier,
  ) {}

  get resendAfterSeconds(): number {
    return this.otp.resendAfterSeconds;
  }

  private adapterFor(type: AccountType): IAccountAdapter {
    const adapter = this.adapters.find((a) => a.accountType === type);
    if (!adapter) throw new AppError(MESSAGES.COMMON.SERVER_ERROR, HttpStatus.INTERNAL_SERVER_ERROR);
    return adapter;
  }

  private async findByEmail(email: string): Promise<AuthAccount | null> {
    const clean = normalizeEmail(email);
    for (const adapter of this.adapters) {
      const account = await adapter.findByEmail(clean);
      if (account) return account;
    }
    return null;
  }

  private async requireAccount(email: string): Promise<AuthAccount> {
    const account = await this.findByEmail(email);
    if (!account) throw new AppError(MESSAGES.USER.NOT_FOUND, HttpStatus.NOT_FOUND);
    return account;
  }

  private async issueSession(account: AuthAccount) {
    const payload: IAuthPayload = { userId: account.id, role: account.role };
    const accessToken = this.tokens.signAccess(payload);
    const refreshToken = this.tokens.signRefresh(payload);
    await this.store.set(`refresh:${account.id}`, sha256(refreshToken), REFRESH_TTL_SECONDS);
    return { accessToken, refreshToken, user: { ...account.profile, role: account.role } };
  }

  private assertCanLogin(account: AuthAccount): void {
    if (account.isBlocked) throw new AppError(MESSAGES.AUTH.ACCOUNT_BLOCKED, HttpStatus.FORBIDDEN);
    if (!account.isEmailVerified) throw new AppError(MESSAGES.AUTH.EMAIL_NOT_VERIFIED, HttpStatus.FORBIDDEN);
  }

  async login(email: string, password: string) {
    const account = await this.findByEmail(email);
    const matches = account ? await this.hasher.compare(password, account.passwordHash) : false;
    if (!account || !matches) throw new AppError(MESSAGES.AUTH.INVALID_CREDENTIALS, HttpStatus.UNAUTHORIZED);
    this.assertCanLogin(account);
    return this.issueSession(account);
  }

  async verifyEmail(email: string, otp: string): Promise<void> {
    const account = await this.requireAccount(email);
    await this.otp.verify(account.email, account.accountType, OtpPurpose.REGISTRATION, otp);
    await this.adapterFor(account.accountType).markEmailVerified(account.id);
  }

  async resendOtp(email: string): Promise<void> {
    const account = await this.requireAccount(email);
    if (account.isEmailVerified) throw new AppError(MESSAGES.OTP.ALREADY_VERIFIED, HttpStatus.BAD_REQUEST);
    await this.otp.send(account.email, account.accountType, OtpPurpose.REGISTRATION);
  }

 async forgotPassword(email: string): Promise<void> {
  const account = await this.findByEmail(email);
  if (!account || !account.isEmailVerified) {
    // Only visible in the server terminal, never sent to the browser
    logger.debug(`Forgot password: no OTP sent to ${normalizeEmail(email)} (${account ? 'email not verified' : 'no account'})`);
    return;
  }
  await this.otp.send(account.email, account.accountType, OtpPurpose.FORGOT_PASSWORD);
}

  async verifyForgotOtp(email: string, otp: string): Promise<void> {
    const account = await this.findByEmail(email);
    if (!account) throw new AppError(MESSAGES.OTP.INVALID, HttpStatus.BAD_REQUEST);
    await this.otp.verify(account.email, account.accountType, OtpPurpose.FORGOT_PASSWORD, otp);
    await this.otp.allowPasswordReset(account.email, account.accountType);
  }

  async resetPassword(email: string, newPassword: string): Promise<void> {
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      throw new AppError(MESSAGES.VALIDATION.PASSWORD_SHORT, HttpStatus.BAD_REQUEST);
    }
    const account = await this.requireAccount(email);
    await this.otp.consumePasswordReset(account.email, account.accountType);
    await this.adapterFor(account.accountType).updatePassword(account.id, await this.hasher.hash(newPassword));
    await this.store.del(`refresh:${account.id}`); // log out all devices
  }

  async refresh(refreshToken: string) {
    let payload: IAuthPayload;
    try {
      payload = this.tokens.verifyRefresh(refreshToken);
    } catch {
      throw new AppError(MESSAGES.AUTH.TOKEN_INVALID, HttpStatus.UNAUTHORIZED);
    }

    const saved = await this.store.get(`refresh:${payload.userId}`);
    if (!saved || saved !== sha256(refreshToken)) {
      throw new AppError(MESSAGES.AUTH.TOKEN_INVALID, HttpStatus.UNAUTHORIZED);
    }

    const type = payload.role === Role.HOSPITAL ? AccountType.HOSPITAL : AccountType.USER;
    const account = await this.adapterFor(type).findById(payload.userId);
    if (!account || account.isBlocked) throw new AppError(MESSAGES.AUTH.TOKEN_INVALID, HttpStatus.UNAUTHORIZED);

    return this.issueSession(account); // rotation: the old refresh token stops working
  }

  async logout(refreshToken?: string): Promise<void> {
    if (!refreshToken) return;
    try {
      const payload = this.tokens.verifyRefresh(refreshToken);
      await this.store.del(`refresh:${payload.userId}`);
    } catch {
      // token already invalid: nothing to remove
    }
  }

  async googleLogin(idToken: string) {
    let info: { email: string; name: string };
    try {
      info = await this.google.verify(idToken);
    } catch {
      throw new AppError(MESSAGES.AUTH.GOOGLE_FAILED, HttpStatus.UNAUTHORIZED);
    }

    const email = normalizeEmail(info.email);
    const userAdapter = this.adapterFor(AccountType.USER);
    let account = await userAdapter.findByEmail(email);

    if (!account) {
      await this.users.createGoogleUser(info.name, email, await this.hasher.hash(randomUUID()));
      account = await userAdapter.findByEmail(email);
    }
    if (!account) throw new AppError(MESSAGES.AUTH.GOOGLE_FAILED, HttpStatus.UNAUTHORIZED);
    if (account.isBlocked) throw new AppError(MESSAGES.AUTH.ACCOUNT_BLOCKED, HttpStatus.FORBIDDEN);

    return this.issueSession(account);
  }
}