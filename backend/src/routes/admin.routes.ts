import { RequestHandler, Router } from 'express';
import AdminController from '../controllers/admin.controller';
import AdminHospitalController from '../controllers/admin-hospital.controller';
import { asyncHandler } from '../middleware/async-handler';
import authorizeRoles from '../middleware/authorize.middleware';
import { Role } from '../constants/enums';
import { ADMIN_ROUTES } from '../constants/api-routes';

// /api/admin
export default function createAdminRoutes(
  c: AdminController,
  hospitals: AdminHospitalController,
  authenticate: RequestHandler,
): Router {
  const router = Router();
  router.use(authenticate, authorizeRoles(Role.ADMIN));

  // users
  router.get(ADMIN_ROUTES.STATS, asyncHandler(c.getStats));
  router.get(ADMIN_ROUTES.USERS, asyncHandler(c.getAllUsers));
  router.patch(ADMIN_ROUTES.USER_BLOCK, asyncHandler(c.updateBlockStatus));

  // hospitals (HOSPITAL_STATS must come before HOSPITAL)
  router.get(ADMIN_ROUTES.HOSPITALS, asyncHandler(hospitals.list));
  router.get(ADMIN_ROUTES.HOSPITAL_STATS, asyncHandler(hospitals.stats));
  router.get(ADMIN_ROUTES.HOSPITAL, asyncHandler(hospitals.details));
  router.get(ADMIN_ROUTES.HOSPITAL_DOCUMENT, asyncHandler(hospitals.document));
  router.patch(ADMIN_ROUTES.HOSPITAL_APPROVE, asyncHandler(hospitals.approve));
  router.patch(ADMIN_ROUTES.HOSPITAL_REJECT, asyncHandler(hospitals.reject));
  router.patch(ADMIN_ROUTES.HOSPITAL_BLOCK, asyncHandler(hospitals.setBlocked));
  router.post(ADMIN_ROUTES.HOSPITAL_VERIFICATION_RERUN, asyncHandler(hospitals.rerunVerification));
  router.patch(ADMIN_ROUTES.HOSPITAL_VERIFICATION_APPLY, asyncHandler(hospitals.applySuggestion));
  return router;
}