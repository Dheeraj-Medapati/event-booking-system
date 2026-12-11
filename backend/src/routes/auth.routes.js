
import { Router } from 'express';
import { createAuthController } from '../controllers/auth.controller.js';

export function createAuthRoutes({ authService }) {
  const router = Router();

  const authController = createAuthController(authService);

  router.post('/register', authController.register);
  router.post('/login', authController.login);

  return router;
}
