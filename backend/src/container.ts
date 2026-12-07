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
import MedicalRequestRepository from './repositories/medical-request.repository';

import OtpService from './services/otp.service';
import AuthService from './services/auth.service';
import UserService from './services/user.service';
import HospitalService from './services/hospital.service';
import AdminService from './services/admin.service';
import AdminHospitalService from './services/admin-hospital.service';
import MedicalRequestService from './services/medical-request.service';
import HospitalMedicalRequestService from './services/hospital-medical-request.service';
import AdminMedicalRequestService from './services/admin-medical-request.service';
import CampaignService from './services/campaign.service';
import SessionService from './services/session.service';
import HospitalVerificationService from './services/hospital-verification.service';
import PincodeCheck from './infrastructure/verification/pincode.check';
import IfscCheck from './infrastructure/verification/ifsc.check';
import WebsiteCheck from './infrastructure/verification/website.check';
import EmailDomainCheck from './infrastructure/verification/email-domain.check';
import PhoneCheck from './infrastructure/verification/phone.check';
import NameCheck from './infrastructure/verification/name.check';
import NominatimClient from './infrastructure/verification/nominatim.client';
import { HospitalAccountAdapter, UserAccountAdapter } from './services/account-adapters';

import AuthController from './controllers/auth.controller';
import UserController from './controllers/user.controller';
import HospitalController from './controllers/hospital.controller';
import AdminController from './controllers/admin.controller';
import AdminHospitalController from './controllers/admin-hospital.controller';
import MedicalRequestController from './controllers/medical-request.controller';
import HospitalMedicalRequestController from './controllers/hospital-medical-request.controller';
import AdminMedicalRequestController from './controllers/admin-medical-request.controller';
import CampaignController from './controllers/campaign.controller';
import { createAuthMiddleware } from './middleware/auth.middleware';

// infrastructure (change a class here to swap a tool, nothing else changes)
const hasher = new BcryptPasswordHasher();
const tokens = new JwtTokenService(config.jwtSecret, config.jwtRefreshSecret);
const store = new RedisKeyValueStore(redisClient);
const sessions = new SessionService(store); // logout / block / password reset end every session
const mailer = new NodemailerEmailService(config.emailUser, config.emailPassword);
const googleVerifier = new GoogleTokenVerifier(config.googleClientId);

// repositories
const userRepository = new UserRepository();
const hospitalRepository = new HospitalRepository();
const adminRepository = new AdminRepository();
const medicalRequestRepository = new MedicalRequestRepository();

// services
const otpService = new OtpService(store, mailer);
const adapters = [new UserAccountAdapter(userRepository), new HospitalAccountAdapter(hospitalRepository)];
const authService = new AuthService(adapters, userRepository, hasher, tokens, otpService, store, googleVerifier, sessions);
const userService = new UserService(userRepository, hasher, otpService);
// public-data checks: to add a new check, write a class and add it to this list
// OpenStreetMap asks every app to send its name and a contact in the User-Agent
const nominatim = new NominatimClient(`CareBridge/1.0 (hospital verification; contact: ${config.emailUser})`);
const verificationChecks = [
  new NameCheck(hospitalRepository, nominatim),
  new PincodeCheck(),
  new IfscCheck(),
  new WebsiteCheck(),
  new EmailDomainCheck(),
  new PhoneCheck(hospitalRepository),
];
const verificationService = new HospitalVerificationService(hospitalRepository, verificationChecks);
const hospitalService = new HospitalService(hospitalRepository, userRepository, hasher, otpService, verificationService);
const adminService = new AdminService(adminRepository, sessions);
const adminHospitalService = new AdminHospitalService(hospitalRepository, verificationService, sessions);
const medicalRequestService = new MedicalRequestService(medicalRequestRepository, hospitalRepository);
const hospitalMedicalRequestService = new HospitalMedicalRequestService(medicalRequestRepository, hospitalRepository);
const adminMedicalRequestService = new AdminMedicalRequestService(medicalRequestRepository);
const campaignService = new CampaignService(medicalRequestRepository);

export const container = {
  authController: new AuthController(authService),
  userController: new UserController(userService),
  hospitalController: new HospitalController(hospitalService),
  adminController: new AdminController(adminService),
  adminHospitalController: new AdminHospitalController(adminHospitalService),
  medicalRequestController: new MedicalRequestController(medicalRequestService),
  hospitalMedicalRequestController: new HospitalMedicalRequestController(hospitalMedicalRequestService),
  adminMedicalRequestController: new AdminMedicalRequestController(adminMedicalRequestService),
  campaignController: new CampaignController(campaignService),
  authenticate: createAuthMiddleware(tokens, sessions),
};

export type Container = typeof container;