import { Types } from 'mongoose';
import { JWTPayload } from '../utils/jwt.js';

declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload;
      requestId?: string;
      idempotencyKey?: string;
    }
  }
}

export interface AuthenticatedRequest extends Express.Request {
  user: JWTPayload;
}

export interface UserSession {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  tokenDigest: string;
  userAgent?: string;
  ip?: string;
  expiresAt: Date;
  createdAt: Date;
  revokedAt?: Date;
  replacedBy?: Types.ObjectId;
}