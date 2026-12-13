import crypto from 'node:crypto';
import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt.js';
import { ForbiddenError, UnauthorizedError } from './errorHandler.js';
import { env } from '../config/env.js';
import { Session } from '../modules/sessions/session.model.js';
import { User } from '../modules/users/user.model.js';

export async function requireAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  const header = req.get('Authorization');
  if (!header?.startsWith('Bearer ')) throw new UnauthorizedError('No access token provided');

  let claims;
  try {
    claims = verifyAccessToken(header.slice(7));
  } catch (error) {
    if (error instanceof Error && error.name === 'TokenExpiredError') {
      throw new UnauthorizedError('Access token expired', 'TOKEN_EXPIRED');
    }
    throw new UnauthorizedError('Invalid access token');
  }

  const [session, user] = await Promise.all([
    Session.exists({ _id: claims.sessionId, userId: claims.sub, revokedAt: null, expiresAt: { $gt: new Date() } }),
    User.findOne({ _id: claims.sub, accountStatus: 'active', emailVerifiedAt: { $type: 'date' } }).select('plan').lean(),
  ]);
  if (!session || !user) throw new UnauthorizedError('Session is no longer active');
  req.user = { ...claims, plan: user.plan };
  next();
}

export function requireTrustedOrigin(req: Request, _res: Response, next: NextFunction): void {
  const origin = req.get('Origin');
  if (!origin || (origin !== env.API_BASE_URL && !env.CORS_ORIGINS.includes(origin))) {
    throw new ForbiddenError('Request origin is not allowed', 'ORIGIN_FORBIDDEN');
  }
  next();
}

export function attachRequestId(req: Request, res: Response, next: NextFunction): void {
  req.requestId = crypto.randomUUID();
  res.set('X-Request-Id', req.requestId);
  next();
}
