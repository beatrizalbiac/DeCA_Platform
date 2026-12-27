import { Router } from 'express';
import * as authController from './auth.controller.js';
import { requireAdmin, requireAuth } from './auth.middleware.js';

export const authRouter = Router();

authRouter.post('/companies', authController.registerCompany);
authRouter.post('/auth/login', authController.login);
authRouter.get('/auth/me', requireAuth, authController.me);
authRouter.post('/companies/:id/users', requireAuth, requireAdmin, authController.addUser);
authRouter.get('/decas', requireAuth, authController.searchDecas);
