import { RequestHandler, Router } from 'express';
import CampaignController from '../controllers/campaign.controller';
import { asyncHandler } from '../middleware/async-handler';
import { CAMPAIGN_ROUTES } from '../constants/api-routes';

// /api/campaigns: approved patients, for every logged-in account
export default function createCampaignRoutes(c: CampaignController, authenticate: RequestHandler): Router {
  const router = Router();
  router.use(authenticate);

  router.get(CAMPAIGN_ROUTES.LIST, asyncHandler(c.list));
  router.get(CAMPAIGN_ROUTES.ONE, asyncHandler(c.details));
  router.get(CAMPAIGN_ROUTES.PHOTO, asyncHandler(c.photo));
  return router;
}