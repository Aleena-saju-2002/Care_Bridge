import { RequestHandler, Router } from 'express';
import HospitalController from '../controllers/hospital.controller';
import { asyncHandler } from '../middleware/async-handler';
import authorizeRoles from '../middleware/authorize.middleware';
import { hospitalDocuments } from '../middleware/hospital-upload.middleware';
import { Role } from '../constants/enums';
import { HOSPITAL_ROUTES } from '../constants/api-routes';

// /api/hospitals: the list for users, and the hospital's own actions. Admin hospital routes are in admin.routes.ts.
export default function createHospitalRoutes(c: HospitalController, authenticate: RequestHandler): Router {
  const router = Router();
  router.get(HOSPITAL_ROUTES.LIST, authenticate, authorizeRoles(Role.USER), asyncHandler(c.listApproved)); // users: verified hospitals
  router.get(HOSPITAL_ROUTES.OPTIONS, authenticate, authorizeRoles(Role.USER), asyncHandler(c.listOptions)); // form dropdown
  router.post(HOSPITAL_ROUTES.REGISTER, hospitalDocuments, asyncHandler(c.register));
  router.get(HOSPITAL_ROUTES.MY_STATUS, authenticate, authorizeRoles(Role.HOSPITAL), asyncHandler(c.getMyStatus));
  return router;
}