import { z } from 'zod';
import {
  createUserSchema, updateUserSchema, changePasswordSchema,
  emailAddress, newPassword, existingPassword, preferencesSchema,
} from './user.model.js';

export { changePasswordSchema };

export const registerSchema = createUserSchema.extend({
  acceptTerms: z.literal(true),
  confirmPassword: newPassword,
}).refine(data => data.password === data.confirmPassword, {
  message: 'Passwords do not match', path: ['confirmPassword'],
});

export const loginSchema = z.strictObject({
  email: emailAddress,
  password: existingPassword,
  rememberMe: z.boolean().optional(),
});

const emailToken = z.string().regex(/^[a-f0-9]{64}$/);
export const verifyEmailSchema = z.strictObject({ token: emailToken, password: existingPassword });
export const resendVerificationSchema = z.strictObject({ email: emailAddress });
export const forgotPasswordSchema = resendVerificationSchema;

export const resetPasswordSchema = z.strictObject({
  token: emailToken,
  password: newPassword,
  confirmPassword: newPassword,
}).refine(data => data.password === data.confirmPassword, {
  message: 'Passwords do not match', path: ['confirmPassword'],
});

export const updateProfileSchema = updateUserSchema;
export const updatePreferencesSchema = z.strictObject({ preferences: preferencesSchema });
export const deleteAccountSchema = z.strictObject({
  confirmText: z.literal('DELETE MY ACCOUNT'),
  password: existingPassword,
});

export const sessionListQuerySchema = z.strictObject({
  page: z.coerce.number().int().min(1).max(10000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});
