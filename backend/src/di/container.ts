import { container, DependencyContainer, instanceCachingFactory } from 'tsyringe';
import { TOKENS } from './tokens';
import { config } from '../config/env';
import redisClient from '../config/redis';

import BcryptPasswordHasher from '../infrastructure/bcrypt-hasher';
import JwtTokenService from '../infrastructure/jwt-token.service';
import RedisKeyValueStore from '../infrastructure/redis-store';
import NodemailerEmailService from '../infrastructure/email.service';
import GoogleTokenVerifier from '../infrastructure/google-verifier';
import WinstonLogger from '../infrastructure/winston-logger';
import NominatimClient from '../infrastructure/verification/nominatim.client';
import NameCheck from '../infrastructure/verification/name.check';
import PincodeCheck from '../infrastructure/verification/pincode.check';
import IfscCheck from '../infrastructure/verification/ifsc.check';
import WebsiteCheck from '../infrastructure/verification/website.check';
import EmailDomainCheck from '../infrastructure/verification/email-domain.check';
import PhoneCheck from '../infrastructure/verification/phone.check';
import GeminiClient from '../infrastructure/ai/gemini.client';
import LocalFileReader from '../infrastructure/local-file-reader';

import UserRepository from '../repositories/user.repository';
import AdminRepository from '../repositories/admin.repository';
import HospitalRepository from '../repositories/hospital.repository';
import MedicalRequestRepository from '../repositories/medical-request.repository';
import DocumentChunkRepository from '../repositories/document-chunk.repository';

import OtpService from '../services/otp.service';
import SessionService from '../services/session.service';
import AuthService from '../services/auth.service';
import UserService from '../services/user.service';
import AdminService from '../services/admin.service';
import HospitalService from '../services/hospital.service';
import AdminHospitalService from '../services/admin-hospital.service';
import HospitalVerificationService from '../services/hospital-verification.service';
import MedicalRequestService from '../services/medical-request.service';
import HospitalMedicalRequestService from '../services/hospital-medical-request.service';
import AdminMedicalRequestService from '../services/admin-medical-request.service';
import CampaignService from '../services/campaign.service';
import MedicalDocumentVerificationService from '../services/medical-document-verification.service';
import { HospitalAccountAdapter, UserAccountAdapter } from '../services/account-adapters';

import AuthController from '../controllers/auth.controller';
import UserController from '../controllers/user.controller';
import AdminController from '../controllers/admin.controller';
import HospitalController from '../controllers/hospital.controller';
import AdminHospitalController from '../controllers/admin-hospital.controller';
import MedicalRequestController from '../controllers/medical-request.controller';
import HospitalMedicalRequestController from '../controllers/hospital-medical-request.controller';
import AdminMedicalRequestController from '../controllers/admin-medical-request.controller';
import CampaignController from '../controllers/campaign.controller';
import { createAuthMiddleware } from '../middleware/auth.middleware';
import { ILogger, ISessionManager, ITokenService } from '../interfaces/ports';
import { AiSettings, AuthSettings, OtpSettings } from '../interfaces/settings.interface';
import CampaignUpdateRepository from '../repositories/campaign-update.repository';
import CampaignUpdateService from '../services/campaign-update.service';
import CampaignUpdateController from '../controllers/campaign-update.controller';
import path from 'path';

/**
 * The DI container (tsyringe). This is the ONLY file that knows the real classes.
 * Every other class asks for an interface token in its constructor (@inject),
 * and tsyringe builds the object with everything it needs.
 * To swap a tool (winston, Redis, OpenStreetMap...), change one line here.
 */
export function registerDependencies(di: DependencyContainer = container): DependencyContainer {
  // 1. settings from .env (config/env.ts), given to the classes that need them
  const authSettings: AuthSettings = {
    accessTokenTtlSeconds: config.jwt.accessTtlSeconds,
    refreshTokenTtlSeconds: config.jwt.refreshTtlSeconds,
  };
  const otpSettings: OtpSettings = { ...config.otp };
  di.register(TOKENS.AuthSettings, { useValue: authSettings });
    di.register(TOKENS.OtpSettings, { useValue: otpSettings });
  const aiSettings: AiSettings = { enabled: Boolean(config.ai.apiKey) };
  di.register(TOKENS.AiSettings, { useValue: aiSettings });

  // 2. tools that need .env values: built once by a factory (instanceCachingFactory = singleton)
  di.register(TOKENS.TokenService, {
    useFactory: instanceCachingFactory(
      () => new JwtTokenService(config.jwt.accessSecret, config.jwt.refreshSecret, authSettings),
    ),
  });
  di.register(TOKENS.PasswordHasher, {
    useFactory: instanceCachingFactory(() => new BcryptPasswordHasher(config.bcryptSaltRounds)),
  });
  di.register(TOKENS.KeyValueStore, {
    useFactory: instanceCachingFactory(() => new RedisKeyValueStore(redisClient)),
  });
  di.register(TOKENS.EmailService, {
    useFactory: instanceCachingFactory(() => new NodemailerEmailService(config.email.user, config.email.password)),
  });
  di.register(TOKENS.GoogleVerifier, {
    useFactory: instanceCachingFactory(() => new GoogleTokenVerifier(config.googleClientId)),
  });
  // OpenStreetMap asks every app to send its name and a contact in the User-Agent
  di.register(TOKENS.PlaceSearch, {
    useFactory: instanceCachingFactory(
      () =>
        new NominatimClient(
          config.externalApis.nominatimUrl,
          `CareBridge/1.0 (hospital verification; contact: ${config.externalApis.nominatimContact})`,
        ),
    ),
  });
    // AI document check: ONE Gemini object is both the language model and the embedding service
  di.register(TOKENS.LanguageModel, {
    useFactory: instanceCachingFactory(() => new GeminiClient(config.ai)),
  });
  di.register(TOKENS.EmbeddingService, { useToken: TOKENS.LanguageModel });
  di.register(TOKENS.UploadedFileReader, {
    useFactory: instanceCachingFactory(() => new LocalFileReader(path.resolve(process.cwd(), config.uploads.dir))),
  });


  // 3. tools without settings

  di.registerSingleton(TOKENS.Logger, WinstonLogger);
  di.registerSingleton(TOKENS.SessionManager, SessionService);
  di.registerSingleton(TOKENS.OtpService, OtpService);

  // 4. repositories
  di.registerSingleton(TOKENS.UserRepository, UserRepository);
  di.registerSingleton(TOKENS.AdminRepository, AdminRepository);
  di.registerSingleton(TOKENS.HospitalRepository, HospitalRepository);
    di.registerSingleton(TOKENS.MedicalRequestRepository, MedicalRequestRepository);
  di.registerSingleton(TOKENS.DocumentChunkRepository, DocumentChunkRepository);
    di.registerSingleton(TOKENS.CampaignUpdateRepository, CampaignUpdateRepository);


  // 5. lists: register many classes under one token, the service gets them all (@injectAll)
  //    To add a public-data check: write the class and add one line here.
  di.registerSingleton(TOKENS.VerificationCheck, NameCheck);
  di.registerSingleton(TOKENS.VerificationCheck, PincodeCheck);
  di.registerSingleton(TOKENS.VerificationCheck, IfscCheck);
  di.registerSingleton(TOKENS.VerificationCheck, WebsiteCheck);
  di.registerSingleton(TOKENS.VerificationCheck, EmailDomainCheck);
  di.registerSingleton(TOKENS.VerificationCheck, PhoneCheck);
  di.registerSingleton(TOKENS.AccountAdapter, UserAccountAdapter);
  di.registerSingleton(TOKENS.AccountAdapter, HospitalAccountAdapter);

  // 6. services
    di.registerSingleton(TOKENS.HospitalVerifier, HospitalVerificationService);
  di.registerSingleton(TOKENS.MedicalDocumentVerifier, MedicalDocumentVerificationService);
  di.registerSingleton(TOKENS.AuthService, AuthService);
  di.registerSingleton(TOKENS.UserService, UserService);
  di.registerSingleton(TOKENS.AdminService, AdminService);
  di.registerSingleton(TOKENS.HospitalService, HospitalService);
  di.registerSingleton(TOKENS.AdminHospitalService, AdminHospitalService);
  di.registerSingleton(TOKENS.MedicalRequestService, MedicalRequestService);
  di.registerSingleton(TOKENS.HospitalMedicalRequestService, HospitalMedicalRequestService);
  di.registerSingleton(TOKENS.AdminMedicalRequestService, AdminMedicalRequestService);
  di.registerSingleton(TOKENS.CampaignService, CampaignService);
    di.registerSingleton(TOKENS.CampaignUpdateService, CampaignUpdateService);


  // 7. controllers (the class itself is the token)
  di.registerSingleton(AuthController);
  di.registerSingleton(UserController);
  di.registerSingleton(AdminController);
  di.registerSingleton(HospitalController);
  di.registerSingleton(AdminHospitalController);
  di.registerSingleton(MedicalRequestController);
  di.registerSingleton(HospitalMedicalRequestController);
  di.registerSingleton(AdminMedicalRequestController);
  di.registerSingleton(CampaignController);
    di.registerSingleton(CampaignUpdateController);


  return di;
}

// Everything app.ts needs to build the routes, taken from the container
export function resolveAppDependencies(di: DependencyContainer = container) {
  return {
    authController: di.resolve(AuthController),
    userController: di.resolve(UserController),
    hospitalController: di.resolve(HospitalController),
    adminController: di.resolve(AdminController),
    adminHospitalController: di.resolve(AdminHospitalController),
    medicalRequestController: di.resolve(MedicalRequestController),
    hospitalMedicalRequestController: di.resolve(HospitalMedicalRequestController),
    adminMedicalRequestController: di.resolve(AdminMedicalRequestController),
    campaignController: di.resolve(CampaignController),
        campaignUpdateController: di.resolve(CampaignUpdateController),
    authenticate: createAuthMiddleware(
      di.resolve<ITokenService>(TOKENS.TokenService),
      di.resolve<ISessionManager>(TOKENS.SessionManager),
    ),
    logger: di.resolve<ILogger>(TOKENS.Logger),
  };
}

export type AppDependencies = ReturnType<typeof resolveAppDependencies>;