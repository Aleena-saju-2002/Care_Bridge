import { RequestHandler, Router } from 'express';
import AdminController from '../controllers/admin.controller';
import AdminHospitalController from '../controllers/admin-hospital.controller';
import { asyncHandler } from '../middleware/async-handler';
import authorizeRoles from '../middleware/authorize.middleware';
import { Role } from '../constants/enums';

export default function createAdminRoutes(
  c: AdminController,
  hospitals: AdminHospitalController,
  authenticate: RequestHandler,
): Router {
  const router = Router();
  router.use(authenticate, authorizeRoles(Role.ADMIN));

  // users
  router.get('/stats', asyncHandler(c.getStats));
  router.get('/users', asyncHandler(c.getAllUsers));
  router.patch('/users/:userId/block', asyncHandler(c.updateBlockStatus));

  // hospitals ("/hospitals/stats" must come before "/hospitals/:hospitalId")
  router.get('/hospitals', asyncHandler(hospitals.list));
  router.get('/hospitals/stats', asyncHandler(hospitals.stats));
  router.get('/hospitals/:hospitalId', asyncHandler(hospitals.details));
  router.get('/hospitals/:hospitalId/documents/:field', asyncHandler(hospitals.document));
  router.patch('/hospitals/:hospitalId/approve', asyncHandler(hospitals.approve));
  router.patch('/hospitals/:hospitalId/reject', asyncHandler(hospitals.reject));
  router.patch('/hospitals/:hospitalId/block', asyncHandler(hospitals.setBlocked));
  router.post('/hospitals/:hospitalId/verification/rerun', asyncHandler(hospitals.rerunVerification));
  router.patch('/hospitals/:hospitalId/verification/apply', asyncHandler(hospitals.applySuggestion));
  return router;
}