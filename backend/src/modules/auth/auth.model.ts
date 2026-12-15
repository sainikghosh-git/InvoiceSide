import mongoose, { Document, Schema, Types } from 'mongoose';

export type VerificationTokenType = 'email_verification' | 'password_reset';

export interface IVerificationToken extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  type: VerificationTokenType;
  tokenHash: string;
  signupPasswordHash?: string;
  signupName?: string;
  expiresAt: Date;
  usedAt?: Date;
  createdAt: Date;
}

const verificationTokenSchema = new Schema<IVerificationToken>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['email_verification', 'password_reset'],
      required: true,
    },
    tokenHash: {
      type: String,
      required: true,
    },
    signupPasswordHash: { type: String, select: false },
    signupName: { type: String },
    expiresAt: {
      type: Date,
      required: true,
      index: { expireAfterSeconds: 0 },
    },
    usedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

verificationTokenSchema.index({ userId: 1, type: 1 });
verificationTokenSchema.index({ tokenHash: 1 });

export const VerificationToken = mongoose.model<IVerificationToken>('VerificationToken', verificationTokenSchema);

export interface CreateVerificationTokenInput {
  userId: Types.ObjectId;
  type: VerificationTokenType;
  tokenHash: string;
  expiresAt: Date;
}

export interface VerificationTokenResult {
  userId: Types.ObjectId;
  type: VerificationTokenType;
}
