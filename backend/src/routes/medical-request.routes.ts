import { RequestHandler, Router } from 'express';
import MedicalRequestController from '../controllers/medical-request.controller';
import { asyncHandler } from '../middleware/async-handler';
import authorizeRoles from '../middleware/authorize.middleware';
import { medicalDocuments } from '../middleware/medical-upload.middleware';
import { Role } from '../constants/enums';

// /api/medical-requests: only logged-in users (patients)
export default function createMedicalRequestRoutes(c: MedicalRequestController, authenticate: RequestHandler): Router {
  const router = Router();
  router.use(authenticate, authorizeRoles(Role.USER));

  router.post('/', medicalDocuments, asyncHandler(c.create));
  router.get('/mine', asyncHandler(c.listMine));
  router.get('/:requestId', asyncHandler(c.getMine));
  return router;
}