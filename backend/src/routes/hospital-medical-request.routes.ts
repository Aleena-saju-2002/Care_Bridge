import { RequestHandler, Router } from 'express';
import HospitalMedicalRequestController from '../controllers/hospital-medical-request.controller';
import { asyncHandler } from '../middleware/async-handler';
import authorizeRoles from '../middleware/authorize.middleware';
import { Role } from '../constants/enums';
import { REVIEW_ROUTES } from '../constants/api-routes';

// /api/hospital/medical-requests: the logged-in hospital reviews requests sent to it
export default function createHospitalMedicalRequestRoutes(
  c: HospitalMedicalRequestController,
  authenticate: RequestHandler,
): Router {
  const router = Router();
  router.use(authenticate, authorizeRoles(Role.HOSPITAL));

  router.get(REVIEW_ROUTES.LIST, asyncHandler(c.list));
  router.get(REVIEW_ROUTES.STATS, asyncHandler(c.stats)); // before ONE
  router.get(REVIEW_ROUTES.ONE, asyncHandler(c.details));
  router.get(REVIEW_ROUTES.DOCUMENT, asyncHandler(c.document));
  router.patch(REVIEW_ROUTES.APPROVE, asyncHandler(c.approve));
  router.patch(REVIEW_ROUTES.REJECT, asyncHandler(c.reject));
    router.post(REVIEW_ROUTES.AI_RERUN, asyncHandler(c.rerunAi));
  return router;
}