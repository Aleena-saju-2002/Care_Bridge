export type Role = 'user' | 'admin' | 'hospital';

export interface AuthUser {
  _id: string;
  role: Role;
  name?: string;
  email?: string;
  avatar?: string;
  hospitalName?: string;
  representativeEmail?: string;
  verificationStatus?: 'pending' | 'approved' | 'rejected';
  [key: string]: unknown;
}

export interface Session {
  accessToken: string;
  user: AuthUser;
}