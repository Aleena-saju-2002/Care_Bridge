import { Router } from 'express';
import UserController from '../controllers/user.controller';
import { asyncHandler } from '../middleware/async-handler';

export default function createUserRoutes(c: UserController): Router {
  const router = Router();
  router.post('/signup', asyncHandler(c.signup));
  return router;
}