import { Request, Response } from 'express';
import { asyncHandler } from '../../middleware/errorHandler.js';
import {
  listUserSessions,
  revokeSession,
  revokeAllUserSessions,
} from './session.service.js';

export const getSessions = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit } = res.locals.query;
  const result = await listUserSessions(req.user!.sub, page, limit);

  const currentSessionId = req.user!.sessionId;
  result.data.forEach((session) => {
    session.isCurrent = session.id === currentSessionId;
  });

  res.json({ success: true, ...result });
});

export const revokeSessionController = asyncHandler(async (req: Request, res: Response) => {
  const sessionId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  await revokeSession(sessionId, req.user!.sub);
  res.json({ success: true, data: { message: 'Session revoked' } });
});

export const revokeAllSessionsController = asyncHandler(async (req: Request, res: Response) => {
  const currentSessionId = req.user!.sessionId;
  const count = await revokeAllUserSessions(req.user!.sub, currentSessionId);
  res.json({ success: true, data: { message: `${count} session(s) revoked` } });
});