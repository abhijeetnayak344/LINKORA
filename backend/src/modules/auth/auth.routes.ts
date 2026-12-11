import { Router } from 'express';
import { authController } from './auth.controller';
import { validate } from '../../middleware/validate.middleware';
import { authenticate } from '../../middleware/auth.middleware';
import {
  registerSchema,
  loginSchema,
  refreshSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from './auth.dto';

const router = Router();

router.post('/register', validate(registerSchema), (req, res) => authController.register(req, res));
router.post('/login', validate(loginSchema), (req, res) => authController.login(req, res));
router.get('/invite/:code', (req, res) => authController.getInvitePreview(req, res));
router.post('/refresh', validate(refreshSchema), (req, res) => authController.refresh(req, res));
router.post('/logout', (req, res) => authController.logout(req, res));
router.get('/me', authenticate, (req, res) => authController.getMe(req, res));

// Password Reset & Email Verification
router.post('/forgot-password', validate(forgotPasswordSchema), (req, res) => authController.forgotPassword(req, res));
router.post('/reset-password', validate(resetPasswordSchema), (req, res) => authController.resetPassword(req, res));
router.post('/verify-email', validate(verifyEmailSchema), (req, res) => authController.verifyEmail(req, res));

export default router;
