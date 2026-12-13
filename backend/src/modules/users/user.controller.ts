import { Request, Response } from 'express';
import { asyncHandler } from '../../middleware/errorHandler.js';
import {
  findUserById,
  updateUser,
  changePassword as changePasswordService,
  getUserPlanLimits,
  deleteUser,
} from './user.service.js';
import { exportSection } from './export.service.js';
import { NotFoundError } from '../../utils/ownershipCheck.js';

export const getMe = asyncHandler(async (req: Request, res: Response) => {
  const user = await findUserById(req.user!.sub);
  if (!user) {
    throw new NotFoundError('User not found');
  }
  res.json({ success: true, data: user });
});

export const updateProfile = asyncHandler(async (req: Request, res: Response) => {
  const user = await updateUser(req.user!.sub, req.body);
  res.json({ success: true, data: user });
});

export const updatePreferences = asyncHandler(async (req: Request, res: Response) => {
  const user = await updateUser(req.user!.sub, { preferences: req.body.preferences });
  res.json({ success: true, data: user.preferences });
});

export const changePassword = asyncHandler(async (req: Request, res: Response) => {
  await changePasswordService(req.user!.sub, req.body);
  res.json({ success: true, data: { message: 'Password changed successfully' } });
});

export const getPlanLimits = asyncHandler(async (req: Request, res: Response) => {
  const limits = await getUserPlanLimits(req.user!.sub);
  res.json({ success: true, data: limits });
});

export const deleteAccount = asyncHandler(async (req: Request, res: Response) => {
  await deleteUser(req.user!.sub, req.body.password);
  res.json({ success: true, data: { message: 'Account deactivated and marked for deletion' } });
});

export const exportData = asyncHandler(async (req: Request, res: Response) => {
  const { section, page, limit } = res.locals.query;
  res.json({ success: true, ...await exportSection(req.user!.sub, section, page, limit) });
});

export {
  getSessions,
  revokeSessionController as revokeSession,
  revokeAllSessionsController as revokeAllSessions,
} from '../sessions/session.controller.js';
