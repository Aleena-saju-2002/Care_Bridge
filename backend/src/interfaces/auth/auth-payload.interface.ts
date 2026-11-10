import { Role } from '../../constants/enums';

export default interface IAuthPayload {
  userId: string;   // user id OR hospital id
  role: Role;
  iat?: number;
  exp?: number;
}