import { RequestHandler, Router } from 'express';
import AdminController from '../controllers/admin.controller';
import { asyncHandler } from '../middleware/async-handler';
import authorizeRoles from '../middleware/authorize.middleware';
import { Role } from '../constants/enums';

export default function createAdminRoutes(c: AdminController, authenticate: RequestHandler): Router {
  const router = Router();
  router.use(authenticate, authorizeRoles(Role.ADMIN));
  router.get('/stats', asyncHandler(c.getStats));
  router.get('/users', asyncHandler(c.getAllUsers));
  router.patch('/users/:userId/block', asyncHandler(c.updateBlockStatus));
  return router;
}