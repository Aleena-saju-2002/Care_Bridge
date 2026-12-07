import { RequestHandler, Router } from 'express';
import HospitalController from '../controllers/hospital.controller';
import { asyncHandler } from '../middleware/async-handler';
import authorizeRoles from '../middleware/authorize.middleware';
import { hospitalDocuments } from '../middleware/hospital-upload.middleware';
import { Role } from '../constants/enums';

// Hospital routes: the list for users, and the hospital's own actions. Admin hospital routes are in admin.routes.ts.
export default function createHospitalRoutes(c: HospitalController, authenticate: RequestHandler): Router {
  const router = Router();
  router.get('/', authenticate, authorizeRoles(Role.USER), asyncHandler(c.listApproved)); // users: verified hospitals
  router.get('/options', authenticate, authorizeRoles(Role.USER), asyncHandler(c.listOptions)); // form dropdown
  router.post('/register', hospitalDocuments, asyncHandler(c.register));
  router.get('/me/status', authenticate, authorizeRoles(Role.HOSPITAL), asyncHandler(c.getMyStatus));
  return router;
}