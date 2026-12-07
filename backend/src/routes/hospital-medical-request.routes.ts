import { RequestHandler, Router } from 'express';
import HospitalMedicalRequestController from '../controllers/hospital-medical-request.controller';
import { asyncHandler } from '../middleware/async-handler';
import authorizeRoles from '../middleware/authorize.middleware';
import { Role } from '../constants/enums';

// /api/hospital/medical-requests: the logged-in hospital reviews requests sent to it
export default function createHospitalMedicalRequestRoutes(
  c: HospitalMedicalRequestController,
  authenticate: RequestHandler,
): Router {
  const router = Router();
  router.use(authenticate, authorizeRoles(Role.HOSPITAL));

  router.get('/', asyncHandler(c.list));
  router.get('/stats', asyncHandler(c.stats)); // before "/:requestId"
  router.get('/:requestId', asyncHandler(c.details));
  router.get('/:requestId/documents/:field', asyncHandler(c.document));
  router.patch('/:requestId/approve', asyncHandler(c.approve));
  router.patch('/:requestId/reject', asyncHandler(c.reject));
  return router;
}