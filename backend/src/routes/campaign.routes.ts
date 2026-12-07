import { RequestHandler, Router } from 'express';
import CampaignController from '../controllers/campaign.controller';
import { asyncHandler } from '../middleware/async-handler';

// /api/campaigns: approved patients, for every logged-in account
export default function createCampaignRoutes(c: CampaignController, authenticate: RequestHandler): Router {
  const router = Router();
  router.use(authenticate);

  router.get('/', asyncHandler(c.list));
  router.get('/:campaignId', asyncHandler(c.details));
  router.get('/:campaignId/photo', asyncHandler(c.photo));
  return router;
}