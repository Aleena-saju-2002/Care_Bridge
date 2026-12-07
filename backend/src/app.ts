import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { Application } from 'express';
import helmet from 'helmet';
import { config } from './config/env';
import { Container } from './container';
import errorMiddleware from './middleware/error.middleware';
import { notFoundMiddleware, requestLogger } from './middleware/not-found.middleware';
import createAuthRoutes from './routes/auth.routes';
import createUserRoutes from './routes/user.routes';
import createHospitalRoutes from './routes/hospital.routes';
import createAdminRoutes from './routes/admin.routes';
import createMedicalRequestRoutes from './routes/medical-request.routes';
import createHospitalMedicalRequestRoutes from './routes/hospital-medical-request.routes';
import createAdminMedicalRequestRoutes from './routes/admin-medical-request.routes';
import createCampaignRoutes from './routes/campaign.routes';

export default function createApp(c: Container): Application {
  const app = express();

  app.set('trust proxy', 1); // needed on Render for secure cookies
  app.use(helmet());
  app.use(cors({ origin: config.clientUrl, credentials: true })); // credentials: cookie
  app.use(express.json());
  app.use(cookieParser());
  app.use(requestLogger);

  app.get('/', (_req, res) => {
    res.json({ message: 'CareBridge API is running' });
  });

  app.use('/api/auth', createAuthRoutes(c.authController));
  app.use('/api/users', createUserRoutes(c.userController));
  app.use('/api/hospitals', createHospitalRoutes(c.hospitalController, c.authenticate));
  app.use('/api/medical-requests', createMedicalRequestRoutes(c.medicalRequestController, c.authenticate));
  app.use('/api/hospital/medical-requests', createHospitalMedicalRequestRoutes(c.hospitalMedicalRequestController, c.authenticate));
  app.use('/api/campaigns', createCampaignRoutes(c.campaignController, c.authenticate));
  // before '/api/admin', so the admin routes below do not run the auth check twice
  app.use('/api/admin/medical-requests', createAdminMedicalRequestRoutes(c.adminMedicalRequestController, c.authenticate));
  app.use('/api/admin', createAdminRoutes(c.adminController, c.adminHospitalController, c.authenticate));

  app.use(notFoundMiddleware);
  app.use(errorMiddleware);
  return app;
}