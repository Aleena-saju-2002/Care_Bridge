import { inject, injectable } from 'tsyringe';
import { TOKENS } from '../di/tokens';
import { createHash, randomInt } from 'crypto';
import { IEmailService, IKeyValueStore, ILogger, IOtpService } from '../interfaces/ports';
import { AccountType, HttpStatus, OtpPurpose } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import AppError from '../errors/app.error';
import { OtpSettings } from '../interfaces/settings.interface';

const sha256 = (value: string): string => createHash('sha256').update(value).digest('hex');

@injectable()
export default class OtpService implements IOtpService {
  constructor(
    @inject(TOKENS.KeyValueStore) private readonly _store: IKeyValueStore,
    @inject(TOKENS.EmailService) private readonly _mailer: IEmailService,
    @inject(TOKENS.Logger) private readonly _logger: ILogger,
    @inject(TOKENS.OtpSettings) private readonly _settings: OtpSettings, // all OTP rules come from .env
  ) {}

  get resendAfterSeconds(): number {
    return this._settings.resendCooldownSeconds;
  }

  private key(kind: string, type: AccountType, purpose: OtpPurpose, email: string): string {
    return `${kind}:${type}:${purpose}:${email}`;
  }

  async send(email: string, type: AccountType, purpose: OtpPurpose): Promise<void> {
    const otpKey = this.key('otp', type, purpose, email);
    const cooldownKey = this.key('otp-cd', type, purpose, email);

    if (await this._store.get(cooldownKey)) {
      throw new AppError(MESSAGES.OTP.WAIT, HttpStatus.TOO_MANY_REQUESTS);
    }

    const otp = randomInt(100000, 1000000).toString();
    await this._store.set(otpKey, sha256(otp), this._settings.ttlSeconds);
    await this._store.del(this.key('otp-try', type, purpose, email));

    try {
      await this._mailer.sendOtp(email, otp, purpose, type, Math.round(this._settings.ttlSeconds / 60));
    } catch (error) {
      await this._store.del(otpKey);
      this._logger.error('OTP email failed', { error, email });
      throw new AppError(MESSAGES.OTP.EMAIL_FAILED, HttpStatus.BAD_GATEWAY);
    }

    await this._store.set(cooldownKey, '1', this._settings.resendCooldownSeconds);
    if (this._settings.showInLogs) this._logger.debug(`DEV OTP for ${email}: ${otp}`);
  }

  async verify(email: string, type: AccountType, purpose: OtpPurpose, otp: string): Promise<void> {
    const otpKey = this.key('otp', type, purpose, email);
    const attemptKey = this.key('otp-try', type, purpose, email);

    const stored = await this._store.get(otpKey);
    if (!stored) throw new AppError(MESSAGES.OTP.EXPIRED, HttpStatus.BAD_REQUEST);

    const attempts = Number((await this._store.get(attemptKey)) ?? 0);
    if (attempts >= this._settings.maxAttempts) {
      await this._store.del(otpKey);
      throw new AppError(MESSAGES.OTP.TOO_MANY_ATTEMPTS, HttpStatus.TOO_MANY_REQUESTS);
    }

    if (stored !== sha256(otp)) {
      await this._store.set(attemptKey, String(attempts + 1), this._settings.ttlSeconds);
      throw new AppError(MESSAGES.OTP.INVALID, HttpStatus.BAD_REQUEST);
    }

    await this._store.del(otpKey);
    await this._store.del(attemptKey);
  }

  async allowPasswordReset(email: string, type: AccountType): Promise<void> {
    await this._store.set(this.key('reset-ok', type, OtpPurpose.FORGOT_PASSWORD, email), '1', this._settings.resetWindowSeconds);
  }

  async consumePasswordReset(email: string, type: AccountType): Promise<void> {
    const key = this.key('reset-ok', type, OtpPurpose.FORGOT_PASSWORD, email);
    if (!(await this._store.get(key))) {
      throw new AppError(MESSAGES.OTP.RESET_NOT_VERIFIED, HttpStatus.BAD_REQUEST);
    }
    await this._store.del(key);
  }
}