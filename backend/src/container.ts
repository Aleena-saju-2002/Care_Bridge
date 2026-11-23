import { config } from './config/env';
import redisClient from './config/redis';

import BcryptPasswordHasher from './infrastructure/bcrypt-hasher';
import JwtTokenService from './infrastructure/jwt-token.service';
import RedisKeyValueStore from './infrastructure/redis-store';
import NodemailerEmailService from './infrastructure/email.service';
import GoogleTokenVerifier from './infrastructure/google-verifier';

import UserRepository from './repositories/user.repository';
import HospitalRepository from './repositories/hospital.repository';
import AdminRepository from './repositories/admin.repository';

import OtpService from './services/otp.service';
import AuthService from './services/auth.service';
import UserService from './services/user.service';
import HospitalService from './services/hospital.service';
import AdminService from './services/admin.service';
import AdminHospitalService from './services/admin-hospital.service';
import { HospitalAccountAdapter, UserAccountAdapter } from './services/account-adapters';

import AuthController from './controllers/auth.controller';
import UserController from './controllers/user.controller';
import HospitalController from './controllers/hospital.controller';
import AdminController from './controllers/admin.controller';
import AdminHospitalController from './controllers/admin-hospital.controller';
import { createAuthMiddleware } from './middleware/auth.middleware';

// infrastructure (change a class here to swap a tool, nothing else changes)
const hasher = new BcryptPasswordHasher();
const tokens = new JwtTokenService(config.jwtSecret, config.jwtRefreshSecret);
const store = new RedisKeyValueStore(redisClient);
const mailer = new NodemailerEmailService(config.emailUser, config.emailPassword);
const googleVerifier = new GoogleTokenVerifier(config.googleClientId);

// repositories
const userRepository = new UserRepository();
const hospitalRepository = new HospitalRepository();
const adminRepository = new AdminRepository();

// services
const otpService = new OtpService(store, mailer);
const adapters = [new UserAccountAdapter(userRepository), new HospitalAccountAdapter(hospitalRepository)];
const authService = new AuthService(adapters, userRepository, hasher, tokens, otpService, store, googleVerifier);
const userService = new UserService(userRepository, hasher, otpService);
const hospitalService = new HospitalService(hospitalRepository, userRepository, hasher, otpService);
const adminService = new AdminService(adminRepository);
const adminHospitalService = new AdminHospitalService(hospitalRepository);

export const container = {
  authController: new AuthController(authService),
  userController: new UserController(userService),
  hospitalController: new HospitalController(hospitalService),
  adminController: new AdminController(adminService),
  adminHospitalController: new AdminHospitalController(adminHospitalService),
  authenticate: createAuthMiddleware(tokens),
};

export type Container = typeof container;