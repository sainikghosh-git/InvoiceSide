import mongoose, { Document, Schema, Types } from 'mongoose';
import { z } from 'zod';

export interface IUser extends Document {
  _id: Types.ObjectId;
  fullName: string;
  email: string;
  passwordHash: string;
  emailVerifiedAt: Date | null;
  termsAcceptedAt?: Date;
  accountStatus: 'active' | 'suspended' | 'pending_deletion';
  plan: 'free' | 'pro';
  monthlyPublishedCount: number;
  billingPeriodStart: Date;
  preferences: {
    locale: string;
    timezone: string;
    theme: 'light' | 'dark' | 'system';
  };
  createdAt: Date;
  updatedAt: Date;
  sessionMutation?: number;
}

const userSchema = new Schema<IUser>(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    termsAcceptedAt: { type: Date },
    emailVerifiedAt: {
      type: Date,
      default: null,
    },
    accountStatus: {
      type: String,
      enum: ['active', 'suspended', 'pending_deletion'],
      default: 'active',
    },
    plan: {
      type: String,
      enum: ['free', 'pro'],
      default: 'free',
    },
    monthlyPublishedCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    billingPeriodStart: {
      type: Date,
      default: () => new Date(),
    },
    sessionMutation: { type: Number, select: false },
    preferences: {
      locale: { type: String, default: 'en-US' },
      timezone: { type: String, default: 'UTC' },
      theme: { type: String, enum: ['light', 'dark', 'system'], default: 'system' },
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

userSchema.index({ accountStatus: 1 });
userSchema.index({ plan: 1 });

userSchema.set('toJSON', {
  transform: function (_doc, ret) {
    const obj = ret as unknown as Record<string, unknown>;
    delete obj.passwordHash;
    delete obj.sessionMutation;
    return obj;
  },
});

export const User = mongoose.model<IUser>('User', userSchema);

export const emailAddress = z.string().trim().toLowerCase().email().max(254);
export const newPassword = z.string().min(12).max(72).refine(
  value => Buffer.byteLength(value, 'utf8') <= 72,
  'Password cannot exceed 72 UTF-8 bytes',
);
export const existingPassword = z.string().min(1).max(128);

export const createUserSchema = z.strictObject({
  fullName: z.string().trim().min(1).max(100),
  email: emailAddress,
  password: newPassword,
});

export const preferencesSchema = z.strictObject({
  locale: z.string().min(1).max(35).optional(),
  timezone: z.string().min(1).max(80).optional(),
  theme: z.enum(['light', 'dark', 'system']).optional(),
});

export const updateUserSchema = z.strictObject({
  fullName: z.string().trim().min(1).max(100).optional(),
  preferences: preferencesSchema.optional(),
});

export const changePasswordSchema = z.strictObject({
  currentPassword: existingPassword,
  newPassword,
});

export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
