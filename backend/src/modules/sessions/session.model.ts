import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ISession extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  tokenDigest: string;
  userAgent?: string;
  ip?: string;
  expiresAt: Date;
  revokedAt?: Date;
  replacedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const sessionSchema = new Schema<ISession>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    tokenDigest: {
      type: String,
      required: true,
      select: false,
    },
    userAgent: {
      type: String,
      maxlength: 500,
    },
    ip: {
      type: String,
      maxlength: 45,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expireAfterSeconds: 0 },
    },
    revokedAt: {
      type: Date,
      default: null,
    },
    replacedBy: {
      type: Schema.Types.ObjectId,
      ref: 'Session',
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

sessionSchema.index({ userId: 1, revokedAt: 1 });
sessionSchema.index({ tokenDigest: 1 }, { unique: true, name: 'session_token_digest_unique' });
sessionSchema.index({ userId: 1, revokedAt: 1, createdAt: -1, _id: -1 });

export const Session = mongoose.model<ISession>('Session', sessionSchema);

export interface CreateSessionInput {
  userId: Types.ObjectId;
  tokenDigest: string;
  userAgent?: string;
  ip?: string;
  expiresAt: Date;
}

export interface SessionInfo {
  id: string;
  userAgent?: string;
  ip?: string;
  createdAt: Date;
  expiresAt: Date;
  revokedAt?: Date;
  isCurrent: boolean;
}