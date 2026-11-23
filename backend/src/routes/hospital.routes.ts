import { RequestHandler, Router } from 'express';
import HospitalController from '../controllers/hospital.controller';
import { asyncHandler } from '../middleware/async-handler';
import authorizeRoles from '../middleware/authorize.middleware';
import { hospitalDocuments } from '../middleware/hospital-upload.middleware';
import { Role } from '../constants/enums';

// Routes for the hospital itself. Admin hospital routes are in admin.routes.ts.
export default function createHospitalRoutes(c: HospitalController, authenticate: RequestHandler): Router {
  const router = Router();
  router.post('/register', hospitalDocuments, asyncHandler(c.register));
  router.get('/me/status', authenticate, authorizeRoles(Role.HOSPITAL), asyncHandler(c.getMyStatus));
  return router;
}