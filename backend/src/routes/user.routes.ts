import { Router } from 'express';
import UserController from '../controllers/user.controller';
import { asyncHandler } from '../middleware/async-handler';
import { USER_ROUTES } from '../constants/api-routes';

// /api/users
export default function createUserRoutes(c: UserController): Router {
  const router = Router();
  router.post(USER_ROUTES.SIGNUP, asyncHandler(c.signup));
  return router;
}