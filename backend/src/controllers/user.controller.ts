import { Request, Response } from 'express';
import UserService from '../services/user.service';
import UserMapper from '../mappers/user.mapper';
import { HttpStatus } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import { successResponse } from '../utils/response';
import { requireFields } from '../utils/validate';

export default class UserController {
  constructor(private readonly users: UserService) {}

  signup = async (req: Request, res: Response): Promise<void> => {
    requireFields(req.body, ['name', 'email', 'password', 'dob']);
    const user = await this.users.signup(req.body);
    res.status(HttpStatus.CREATED).json(successResponse(MESSAGES.USER.SIGNUP_SUCCESS, { user: UserMapper.toSafeUser(user) }));
  };
}