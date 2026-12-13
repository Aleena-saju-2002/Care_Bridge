import { inject, injectable } from 'tsyringe';
import { TOKENS } from '../di/tokens';
import { Request, Response } from 'express';
import { IUserService } from '../interfaces/services.interface';
import UserMapper from '../mappers/user.mapper';
import { MESSAGES } from '../constants/messages';
import { ResponseHandler } from '../utils/response';
import { requireFields } from '../utils/validate';

@injectable()
export default class UserController {
  constructor(@inject(TOKENS.UserService) private readonly _users: IUserService) {}

  signup = async (req: Request, res: Response): Promise<void> => {
    requireFields(req.body, ['name', 'email', 'password', 'dob']);
    const user = await this._users.signup(req.body);
    ResponseHandler.created(res, MESSAGES.USER.SIGNUP_SUCCESS, { user: UserMapper.toSafeUser(user) });
  };
}