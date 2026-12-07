import { Role } from '../../constants/enums';

export default interface IAuthPayload {
  userId: string;   // user id OR hospital id
  role: Role;
  iat?: number;     // issued at, in seconds (added by jsonwebtoken)
  issuedAtMs?: number; // issued at, in milliseconds (ours: exact time for session checks)
  exp?: number;
}