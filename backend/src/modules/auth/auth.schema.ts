import { z } from 'zod';
import {
  registerSchema,
  loginSchema,
  verifyEmailSchema,
  resendVerificationSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from '../users/user.schema.js';

export const authRegisterSchema = registerSchema;
export const authLoginSchema = loginSchema;
export const authVerifyEmailSchema = verifyEmailSchema;
export const authResendVerificationSchema = resendVerificationSchema;
export const authForgotPasswordSchema = forgotPasswordSchema;
export const authResetPasswordSchema = resetPasswordSchema;

export const refreshTokenSchema = z.object({}).strict();

export const logoutSchema = z.object({}).strict();

export type AuthRegisterInput = z.infer<typeof authRegisterSchema>;
export type AuthLoginInput = z.infer<typeof authLoginSchema>;
export type AuthVerifyEmailInput = z.infer<typeof authVerifyEmailSchema>;
export type AuthResendVerificationInput = z.infer<typeof authResendVerificationSchema>;
export type AuthForgotPasswordInput = z.infer<typeof authForgotPasswordSchema>;
export type AuthResetPasswordInput = z.infer<typeof authResetPasswordSchema>;