import { inject, injectable } from 'tsyringe';
import { TOKENS } from '../di/tokens';
import { IUserService } from '../interfaces/services.interface';
import IUserRepository from '../interfaces/repositories/user.repository.interface';
import { IOtpService, IPasswordHasher } from '../interfaces/ports';
import IUserSignupDTO from '../dto/user/user-signup.dto';
import { AccountType, HttpStatus, OtpPurpose } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import AppError from '../errors/app.error';
import { calculateAge, MIN_AGE, normalizeEmail } from '../utils/validate';

@injectable()
export default class UserService implements IUserService {
  constructor(
    @inject(TOKENS.UserRepository) private readonly _users: IUserRepository,
    @inject(TOKENS.PasswordHasher) private readonly _hasher: IPasswordHasher,
    @inject(TOKENS.OtpService) private readonly _otp: IOtpService,
  ) {}

  private parseAdultDob(value: string): Date {
    const dob = new Date(value);
    if (Number.isNaN(dob.getTime())) {
      throw new AppError(MESSAGES.USER.INVALID_DOB, HttpStatus.BAD_REQUEST);
    }
    if (calculateAge(dob) < MIN_AGE) {
      throw new AppError(MESSAGES.USER.UNDERAGE, HttpStatus.BAD_REQUEST);
    }
    return dob;
  }

  async signup(data: IUserSignupDTO) {
    const dob = this.parseAdultDob(data.dob);
    const email = normalizeEmail(data.email);

    if (await this._users.findByEmail(email)) {
      throw new AppError(MESSAGES.USER.EMAIL_EXISTS, HttpStatus.CONFLICT);
    }

    const user = await this._users.createUser({
      name: data.name.trim(),
      email,
      password: await this._hasher.hash(data.password),
      dob,
      isVerified: false,
    });

    // If the email fails the user can press Resend OTP, so we keep the account.
    await this._otp.send(email, AccountType.USER, OtpPurpose.REGISTRATION);
    return user;
  }
}