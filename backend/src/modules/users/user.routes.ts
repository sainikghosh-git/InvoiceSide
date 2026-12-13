import { z } from 'zod';
import { objectId } from '../../middleware/validate.js';
import { Router } from 'express';
import { requireAuth } from '../../middleware/requireAuth.js';
import { validateBody, validateQuery, validateParams } from '../../middleware/validate.js';
import {
  updateProfileSchema,
  updatePreferencesSchema,
  changePasswordSchema,
  deleteAccountSchema,
  sessionListQuerySchema,
} from './user.schema.js';
import { exportSections } from './export.service.js';
import * as userController from './user.controller.js';

const router = Router();

router.use(requireAuth);

router.get('/me', userController.getMe);
router.patch('/me', validateBody(updateProfileSchema), userController.updateProfile);
router.patch('/me/preferences', validateBody(updatePreferencesSchema), userController.updatePreferences);
router.post('/me/change-password', validateBody(changePasswordSchema), userController.changePassword);
router.get('/me/plan-limits', userController.getPlanLimits);
router.delete('/me', validateBody(deleteAccountSchema), userController.deleteAccount);
router.get('/me/export', validateQuery(sessionListQuerySchema.extend({
  section: z.enum(exportSections).default('profile'),
})), userController.exportData);
router.get('/me/sessions', validateQuery(sessionListQuerySchema), userController.getSessions);
router.delete('/me/sessions/:id', validateParams(z.strictObject({ id: objectId })), userController.revokeSession);
router.delete('/me/sessions', userController.revokeAllSessions);

export default router;