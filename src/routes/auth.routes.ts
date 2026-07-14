import { Router } from 'express';
import {
  register,
  login,
  logout,
  refreshToken,
  changePassword,
} from '../controllers/auth.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  changePasswordSchema,
} from '../validators/auth.validator';

const router = Router();

// Public routes
router.post('/register',      validate(registerSchema),     register);
router.post('/login',         validate(loginSchema),        login);
router.post('/refresh-token', validate(refreshTokenSchema), refreshToken);

// Protected routes
router.post('/logout',          authenticate, logout);
router.patch('/change-password', authenticate, validate(changePasswordSchema), changePassword);

export default router;