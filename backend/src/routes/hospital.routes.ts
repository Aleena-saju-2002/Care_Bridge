import { RequestHandler, Router } from 'express';
import HospitalController from '../controllers/hospital.controller';
import { asyncHandler } from '../middleware/async-handler';
import authorizeRoles from '../middleware/authorize.middleware';
import { hospitalDocuments } from '../middleware/hospital-upload.middleware';
import { Role } from '../constants/enums';

export default function createHospitalRoutes(c: HospitalController, authenticate: RequestHandler): Router {
  const router = Router();
  const admin = [authenticate, authorizeRoles(Role.ADMIN)];

  router.post('/register', hospitalDocuments, asyncHandler(c.register));
  router.get('/me/status', authenticate, authorizeRoles(Role.HOSPITAL), asyncHandler(c.getMyStatus));

  router.get('/admin/list', ...admin, asyncHandler(c.adminList));
  router.patch('/admin/:hospitalId/approve', ...admin, asyncHandler(c.approve));
  router.patch('/admin/:hospitalId/reject', ...admin, asyncHandler(c.reject));
  return router;
}