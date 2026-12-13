import { Types } from 'mongoose';
import { Session, SessionInfo } from './session.model.js';
import { NotFoundError } from '../../utils/ownershipCheck.js';

export async function revokeSession(sessionId: string, userId: string): Promise<void> {
  const session = await Session.findOneAndUpdate(
    { _id: new Types.ObjectId(sessionId), userId: new Types.ObjectId(userId) },
    { $set: { revokedAt: new Date() } },
    { returnDocument: 'after' }
  ).exec();

  if (!session) {
    throw new NotFoundError('Session not found');
  }
}

export async function revokeAllUserSessions(userId: string, exceptSessionId?: string): Promise<number> {
  const query: Record<string, unknown> = {
    userId: new Types.ObjectId(userId),
    revokedAt: null,
  };
  if (exceptSessionId) {
    query._id = { $ne: new Types.ObjectId(exceptSessionId) };
  }
  const result = await Session.updateMany(query, { $set: { revokedAt: new Date() } }).exec();
  return result.modifiedCount;
}

export async function listUserSessions(userId: string, page = 1, limit = 20): Promise<{ data: SessionInfo[]; pagination: { total: number; page: number; limit: number; totalPages: number } }> {
  const skip = (page - 1) * limit;

  const filter = { userId: new Types.ObjectId(userId), revokedAt: null, expiresAt: { $gt: new Date() } };
  const [sessions, total] = await Promise.all([
    Session.find(filter).select('userAgent ip createdAt expiresAt')
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .exec(),
    Session.countDocuments(filter).exec(),
  ]);

  return {
    data: sessions.map((s) => ({
      id: s._id.toString(),
      userAgent: s.userAgent,
      ip: s.ip,
      createdAt: s.createdAt,
      expiresAt: s.expiresAt,
      isCurrent: false,
    })),
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
}

