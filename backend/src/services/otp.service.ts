import { createHash, randomInt } from 'crypto';
import { IEmailService, IKeyValueStore, IOtpService } from '../interfaces/ports';
import { AccountType, HttpStatus, OtpPurpose } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import { config } from '../config/env';
import AppError from '../errors/app.error';
import logger from '../utils/logger';

const OTP_TTL_SECONDS = 300;
const RESEND_COOLDOWN_SECONDS = 60;
const MAX_ATTEMPTS = 5;
const RESET_WINDOW_SECONDS = 600;

const sha256 = (value: string): string => createHash('sha256').update(value).digest('hex');

export default class OtpService implements IOtpService {
  readonly resendAfterSeconds = RESEND_COOLDOWN_SECONDS;

  constructor(private readonly store: IKeyValueStore, private readonly mailer: IEmailService) {}

  private key(kind: string, type: AccountType, purpose: OtpPurpose, email: string): string {
    return `${kind}:${type}:${purpose}:${email}`;
  }

  async send(email: string, type: AccountType, purpose: OtpPurpose): Promise<void> {
    const otpKey = this.key('otp', type, purpose, email);
    const cooldownKey = this.key('otp-cd', type, purpose, email);

    if (await this.store.get(cooldownKey)) {
      throw new AppError(MESSAGES.OTP.WAIT, HttpStatus.TOO_MANY_REQUESTS);
    }

    const otp = randomInt(100000, 1000000).toString();
    await this.store.set(otpKey, sha256(otp), OTP_TTL_SECONDS);
    await this.store.del(this.key('otp-try', type, purpose, email));

    try {
      await this.mailer.sendOtp(email, otp, purpose, type, OTP_TTL_SECONDS / 60);
    } catch (error) {
      await this.store.del(otpKey);
      logger.error('OTP email failed', { error, email });
      throw new AppError(MESSAGES.OTP.EMAIL_FAILED, HttpStatus.BAD_GATEWAY);
    }

    await this.store.set(cooldownKey, '1', RESEND_COOLDOWN_SECONDS);
    if (!config.isProduction) logger.debug(`DEV OTP for ${email}: ${otp}`);
  }

  async verify(email: string, type: AccountType, purpose: OtpPurpose, otp: string): Promise<void> {
    const otpKey = this.key('otp', type, purpose, email);
    const attemptKey = this.key('otp-try', type, purpose, email);

    const stored = await this.store.get(otpKey);
    if (!stored) throw new AppError(MESSAGES.OTP.EXPIRED, HttpStatus.BAD_REQUEST);

    const attempts = Number((await this.store.get(attemptKey)) ?? 0);
    if (attempts >= MAX_ATTEMPTS) {
      await this.store.del(otpKey);
      throw new AppError(MESSAGES.OTP.TOO_MANY_ATTEMPTS, HttpStatus.TOO_MANY_REQUESTS);
    }

    if (stored !== sha256(otp)) {
      await this.store.set(attemptKey, String(attempts + 1), OTP_TTL_SECONDS);
      throw new AppError(MESSAGES.OTP.INVALID, HttpStatus.BAD_REQUEST);
    }

    await this.store.del(otpKey);
    await this.store.del(attemptKey);
  }

  async allowPasswordReset(email: string, type: AccountType): Promise<void> {
    await this.store.set(this.key('reset-ok', type, OtpPurpose.FORGOT_PASSWORD, email), '1', RESET_WINDOW_SECONDS);
  }

  async consumePasswordReset(email: string, type: AccountType): Promise<void> {
    const key = this.key('reset-ok', type, OtpPurpose.FORGOT_PASSWORD, email);
    if (!(await this.store.get(key))) {
      throw new AppError(MESSAGES.OTP.RESET_NOT_VERIFIED, HttpStatus.BAD_REQUEST);
    }
    await this.store.del(key);
  }
}