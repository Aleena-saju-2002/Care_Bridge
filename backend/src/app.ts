import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { Application } from 'express';
import helmet from 'helmet';
import { config } from './config/env';
import { AppDependencies } from './di/container';
import { BASE_ROUTES } from './constants/api-routes';
import { MESSAGES } from './constants/messages';
import { createErrorMiddleware } from './middleware/error.middleware';
import { notFoundMiddleware } from './middleware/not-found.middleware';
import { createRequestLogger } from './middleware/request-logger.middleware';
import { ResponseHandler } from './utils/response';
import createAuthRoutes from './routes/auth.routes';
import createUserRoutes from './routes/user.routes';
import createHospitalRoutes from './routes/hospital.routes';
import createAdminRoutes from './routes/admin.routes';
import createMedicalRequestRoutes from './routes/medical-request.routes';
import createHospitalMedicalRequestRoutes from './routes/hospital-medical-request.routes';
import createAdminMedicalRequestRoutes from './routes/admin-medical-request.routes';
import createCampaignRoutes from './routes/campaign.routes';

// Builds the Express app from objects the DI container already created (di/container.ts)
export default function createApp(d: AppDependencies): Application {
  const app = express();

  app.set('trust proxy', config.trustProxy); // TRUST_PROXY in .env (needed on Render for secure cookies)
  app.use(helmet());
  app.use(cors({ origin: config.clientUrl, credentials: true })); // credentials: cookie
  app.use(express.json());
  app.use(cookieParser());
  app.use(createRequestLogger(d.logger));

  app.get(BASE_ROUTES.HEALTH, (_req, res) => {
    ResponseHandler.success(res, MESSAGES.COMMON.API_RUNNING);
  });

  app.use(BASE_ROUTES.AUTH, createAuthRoutes(d.authController));
  app.use(BASE_ROUTES.USERS, createUserRoutes(d.userController));
  app.use(BASE_ROUTES.HOSPITALS, createHospitalRoutes(d.hospitalController, d.authenticate));
  app.use(
    BASE_ROUTES.MEDICAL_REQUESTS,
    createMedicalRequestRoutes(d.medicalRequestController, d.authenticate, d.campaignUpdateController),
  );
  app.use(
    BASE_ROUTES.HOSPITAL_MEDICAL_REQUESTS,
    createHospitalMedicalRequestRoutes(d.hospitalMedicalRequestController, d.authenticate),
  );
  app.use(
    BASE_ROUTES.CAMPAIGNS,
    createCampaignRoutes(d.campaignController, d.authenticate, d.campaignUpdateController),
  );
  // before ADMIN, so the admin routes below do not run the auth check twice
  app.use(
    BASE_ROUTES.ADMIN_MEDICAL_REQUESTS,
    createAdminMedicalRequestRoutes(d.adminMedicalRequestController, d.authenticate),
  );
  app.use(BASE_ROUTES.ADMIN, createAdminRoutes(d.adminController, d.adminHospitalController, d.authenticate));

  app.use(notFoundMiddleware);
  app.use(createErrorMiddleware(d.logger));
  return app;
}