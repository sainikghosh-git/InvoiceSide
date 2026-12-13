import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import { z } from 'zod';
import { env } from '../config/env.js';

import { objectId } from '../middleware/validate.js';
const accessClaims = z.object({
  sub: objectId,
  sessionId: objectId,
  type: z.literal('access'),
  iat: z.number().int(),
  exp: z.number().int(),
});

export type JWTPayload = z.infer<typeof accessClaims> & { plan: 'free' | 'pro' };

export function signAccessToken(userId: string, sessionId: string): string {
  return jwt.sign({ sub: userId, sessionId, type: 'access' }, env.JWT_ACCESS_SECRET, {
    algorithm: 'HS256',
    expiresIn: env.JWT_ACCESS_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });
}

export function verifyAccessToken(token: string) {
  return accessClaims.parse(jwt.verify(token, env.JWT_ACCESS_SECRET, { algorithms: ['HS256'] }));
}

export function generateSecureToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function safeCompare(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

export function refreshLifetimeMs(): number {
  const unit = env.REFRESH_TOKEN_EXPIRES_IN.slice(-1) as 's' | 'm' | 'h' | 'd';
  return Number(env.REFRESH_TOKEN_EXPIRES_IN.slice(0, -1)) *
    { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 }[unit];
}
