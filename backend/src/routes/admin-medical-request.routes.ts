import { RequestHandler, Router } from 'express';
import AdminMedicalRequestController from '../controllers/admin-medical-request.controller';
import { asyncHandler } from '../middleware/async-handler';
import authorizeRoles from '../middleware/authorize.middleware';
import { Role } from '../constants/enums';

// /api/admin/medical-requests: "Patient management" for the admin
export default function createAdminMedicalRequestRoutes(
  c: AdminMedicalRequestController,
  authenticate: RequestHandler,
): Router {
  const router = Router();
  router.use(authenticate, authorizeRoles(Role.ADMIN));

  router.get('/', asyncHandler(c.list));
  router.get('/stats', asyncHandler(c.stats)); // before "/:requestId"
  router.get('/:requestId', asyncHandler(c.details));
  router.get('/:requestId/documents/:field', asyncHandler(c.document));
  router.patch('/:requestId/approve', asyncHandler(c.approve));
  router.patch('/:requestId/reject', asyncHandler(c.reject));
  return router;
}