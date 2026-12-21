import { RequestHandler, Router } from 'express';
import MedicalRequestController from '../controllers/medical-request.controller';
import CampaignUpdateController from '../controllers/campaign-update.controller';
import { asyncHandler } from '../middleware/async-handler';
import authorizeRoles from '../middleware/authorize.middleware';
import { medicalDocuments } from '../middleware/medical-upload.middleware';
import { updatePhotos } from '../middleware/campaign-update-upload.middleware';
import { Role } from '../constants/enums';
import { MEDICAL_REQUEST_ROUTES } from '../constants/api-routes';

// /api/medical-requests: only logged-in users (patients)
export default function createMedicalRequestRoutes(
  c: MedicalRequestController,
  authenticate: RequestHandler,
  updates: CampaignUpdateController,
): Router {
  const router = Router();
  router.use(authenticate, authorizeRoles(Role.USER));

  router.post(MEDICAL_REQUEST_ROUTES.CREATE, medicalDocuments, asyncHandler(c.create));
  router.get(MEDICAL_REQUEST_ROUTES.MINE, asyncHandler(c.listMine));
  router.get(MEDICAL_REQUEST_ROUTES.ONE, asyncHandler(c.getMine));

  // manage my campaign
  router.patch(MEDICAL_REQUEST_ROUTES.EDIT_CAMPAIGN, asyncHandler(c.editCampaign));
  router.post(MEDICAL_REQUEST_ROUTES.UPDATES, updatePhotos, asyncHandler(updates.post));
  router.delete(MEDICAL_REQUEST_ROUTES.UPDATE_ONE, asyncHandler(updates.remove));
  return router;
}