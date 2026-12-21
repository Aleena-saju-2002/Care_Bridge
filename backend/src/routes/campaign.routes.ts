import { RequestHandler, Router } from 'express';
import CampaignController from '../controllers/campaign.controller';
import CampaignUpdateController from '../controllers/campaign-update.controller';
import { asyncHandler } from '../middleware/async-handler';
import authorizeRoles from '../middleware/authorize.middleware';
import { Role } from '../constants/enums';
import { CAMPAIGN_ROUTES } from '../constants/api-routes';

// /api/campaigns: approved patients, for every logged-in account
export default function createCampaignRoutes(
  c: CampaignController,
  authenticate: RequestHandler,
  updates: CampaignUpdateController,
): Router {
  const router = Router();
  router.use(authenticate);

  router.get(CAMPAIGN_ROUTES.LIST, asyncHandler(c.list));
    router.get(CAMPAIGN_ROUTES.EMERGENCY, asyncHandler(c.emergency)); // before ONE

  router.get(CAMPAIGN_ROUTES.ONE, asyncHandler(c.details));
  router.get(CAMPAIGN_ROUTES.PHOTO, asyncHandler(c.photo));

  // patient updates: everyone reads, only users (donors / the patient) react
  router.get(CAMPAIGN_ROUTES.UPDATES, asyncHandler(updates.list));
  router.get(CAMPAIGN_ROUTES.UPDATE_PHOTO, asyncHandler(updates.photo));
  router.put(CAMPAIGN_ROUTES.UPDATE_REACTION, authorizeRoles(Role.USER), asyncHandler(updates.react));
  return router;
}