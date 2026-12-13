import { inject, injectable } from 'tsyringe';
import { TOKENS } from '../di/tokens';
import { createHash, randomInt } from 'crypto';
import { IEmailService, IKeyValueStore, ILogger, IOtpService } from '../interfaces/ports';
import { AccountType, HttpStatus, OtpPurpose } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import AppError from '../errors/app.error';

const OTP_TTL_SECONDS = 300;
const RESEND_COOLDOWN_SECONDS = 60;
const MAX_ATTEMPTS = 5;
const RESET_WINDOW_SECONDS = 600;

const sha256 = (value: string): string => createHash('sha256').update(value).digest('hex');

@injectable()
export default class OtpService implements IOtpService {
  readonly resendAfterSeconds = RESEND_COOLDOWN_SECONDS;

  constructor(
    @inject(TOKENS.KeyValueStore) private readonly _store: IKeyValueStore,
    @inject(TOKENS.EmailService) private readonly _mailer: IEmailService,
    @inject(TOKENS.Logger) private readonly _logger: ILogger,
    @inject(TOKENS.ShowOtpInLogs) private readonly _showOtpInLogs: boolean, // true only in development
  ) {}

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
    await this._store.set(otpKey, sha256(otp), OTP_TTL_SECONDS);
    await this._store.del(this.key('otp-try', type, purpose, email));

    try {
      await this._mailer.sendOtp(email, otp, purpose, type, OTP_TTL_SECONDS / 60);
    } catch (error) {
      await this._store.del(otpKey);
      this._logger.error('OTP email failed', { error, email });
      throw new AppError(MESSAGES.OTP.EMAIL_FAILED, HttpStatus.BAD_GATEWAY);
    }

    await this._store.set(cooldownKey, '1', RESEND_COOLDOWN_SECONDS);
    if (this._showOtpInLogs) this._logger.debug(`DEV OTP for ${email}: ${otp}`);
  }

  async verify(email: string, type: AccountType, purpose: OtpPurpose, otp: string): Promise<void> {
    const otpKey = this.key('otp', type, purpose, email);
    const attemptKey = this.key('otp-try', type, purpose, email);

    const stored = await this._store.get(otpKey);
    if (!stored) throw new AppError(MESSAGES.OTP.EXPIRED, HttpStatus.BAD_REQUEST);

    const attempts = Number((await this._store.get(attemptKey)) ?? 0);
    if (attempts >= MAX_ATTEMPTS) {
      await this._store.del(otpKey);
      throw new AppError(MESSAGES.OTP.TOO_MANY_ATTEMPTS, HttpStatus.TOO_MANY_REQUESTS);
    }

    if (stored !== sha256(otp)) {
      await this._store.set(attemptKey, String(attempts + 1), OTP_TTL_SECONDS);
      throw new AppError(MESSAGES.OTP.INVALID, HttpStatus.BAD_REQUEST);
    }

    await this._store.del(otpKey);
    await this._store.del(attemptKey);
  }

  async allowPasswordReset(email: string, type: AccountType): Promise<void> {
    await this._store.set(this.key('reset-ok', type, OtpPurpose.FORGOT_PASSWORD, email), '1', RESET_WINDOW_SECONDS);
  }

  async consumePasswordReset(email: string, type: AccountType): Promise<void> {
    const key = this.key('reset-ok', type, OtpPurpose.FORGOT_PASSWORD, email);
    if (!(await this._store.get(key))) {
      throw new AppError(MESSAGES.OTP.RESET_NOT_VERIFIED, HttpStatus.BAD_REQUEST);
    }
    await this._store.del(key);
  }
}