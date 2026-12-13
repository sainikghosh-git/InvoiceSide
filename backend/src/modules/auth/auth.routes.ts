import { Router } from 'express';
import { validateBody } from '../../middleware/validate.js';
import { strictAuthRateLimit } from '../../middleware/rateLimit.js';
import {
  authRegisterSchema,
  authLoginSchema,
  authVerifyEmailSchema,
  authResendVerificationSchema,
  authForgotPasswordSchema,
  authResetPasswordSchema,
  logoutSchema,
  refreshTokenSchema,
} from './auth.schema.js';
import { requireTrustedOrigin } from '../../middleware/requireAuth.js';
import * as authController from './auth.controller.js';

const router = Router();

router.post('/register', validateBody(authRegisterSchema), authController.registerController);
router.post('/login', requireTrustedOrigin, strictAuthRateLimit, validateBody(authLoginSchema), authController.loginController);
router.post('/refresh', requireTrustedOrigin, validateBody(refreshTokenSchema.optional()), authController.refreshController);
router.post('/logout', requireTrustedOrigin, validateBody(logoutSchema.optional()), authController.logoutController);
router.post('/verify-email', validateBody(authVerifyEmailSchema), authController.verifyEmailController);
router.post('/resend-verification', validateBody(authResendVerificationSchema), authController.resendVerificationController);
router.post('/forgot-password', strictAuthRateLimit, validateBody(authForgotPasswordSchema), authController.forgotPasswordController);
router.post('/reset-password', validateBody(authResetPasswordSchema), authController.resetPasswordController);

export default router;