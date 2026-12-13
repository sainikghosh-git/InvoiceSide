import { Router } from 'express';
import { requireAuth } from '../../middleware/requireAuth.js';
import { validateQuery, validateParams } from '../../middleware/validate.js';
import { z } from 'zod';
import { objectId } from '../../middleware/validate.js';
import { sessionListQuerySchema } from '../users/user.schema.js';
import * as sessionController from './session.controller.js';

const router = Router();

router.use(requireAuth);

router.get('/', validateQuery(sessionListQuerySchema), sessionController.getSessions);
router.delete('/:id', validateParams(z.strictObject({ id: objectId })), sessionController.revokeSessionController);
router.delete('/', sessionController.revokeAllSessionsController);

export default router;