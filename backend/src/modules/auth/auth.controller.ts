import { CookieOptions, Request, Response } from 'express';
import { asyncHandler } from '../../middleware/errorHandler.js';
import {
  register,
  login,
  refreshAccessToken,
  logout,
  verifyEmail,
  resendVerificationEmail,
  forgotPassword,
  resetPassword,
} from './auth.service.js';
import { UnauthorizedError } from '../../middleware/errorHandler.js';
import { env } from '../../config/env.js';

const cookieOptions: CookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production' || env.COOKIE_SECURE,
  sameSite: 'strict',
  path: '/api/v1/auth',
};

function setRefreshCookie(res: Response, refreshToken: string, expiresAt: Date): void {
  res.clearCookie('refreshToken', { ...cookieOptions, path: '/' });
  res.cookie('refreshToken', refreshToken, { ...cookieOptions, expires: expiresAt });
}

export const registerController = asyncHandler(async (req: Request, res: Response) => {
  await register(req.body);
  res.status(202).json({
    success: true,
    data: { message: 'If registration is available, a verification link will be sent' },
  });
});

export const loginController = asyncHandler(async (req: Request, res: Response) => {
  const { user, accessToken, refreshToken, expiresAt } = await login(req.body, req.get('User-Agent'), req.ip);
  setRefreshCookie(res, refreshToken, expiresAt);
  res.json({
    success: true,
    data: {
      accessToken,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        plan: user.plan,
        emailVerifiedAt: user.emailVerifiedAt,
      },
    },
  });
});

export const refreshController = asyncHandler(async (req: Request, res: Response) => {
  const refreshToken = req.cookies?.refreshToken;
  if (typeof refreshToken !== 'string') throw new UnauthorizedError('Invalid refresh token', 'REFRESH_TOKEN_INVALID');
  const { accessToken, refreshToken: replacement, expiresAt } = await refreshAccessToken(refreshToken, req.get('User-Agent'), req.ip);
  setRefreshCookie(res, replacement, expiresAt);
  res.json({ success: true, data: { accessToken } });
});

export const logoutController = asyncHandler(async (req: Request, res: Response) => {
  const refreshToken = req.cookies?.refreshToken;
  if (typeof refreshToken === 'string') await logout(refreshToken);
  res.clearCookie('refreshToken', cookieOptions);
  res.clearCookie('refreshToken', { ...cookieOptions, path: '/' });
  res.json({ success: true, data: { message: 'Logged out successfully' } });
});

export const verifyEmailController = asyncHandler(async (req: Request, res: Response) => {
  await verifyEmail(req.body.token, req.body.password);
  res.json({ success: true, data: { message: 'Email verified successfully' } });
});

export const resendVerificationController = asyncHandler(async (req: Request, res: Response) => {
  await resendVerificationEmail(req.body.email);
  res.json({ success: true, data: { message: 'If the email exists, a verification link has been sent' } });
});

export const forgotPasswordController = asyncHandler(async (req: Request, res: Response) => {
  await forgotPassword(req.body.email);
  res.json({ success: true, data: { message: 'If the email exists, a password reset link has been sent' } });
});

export const resetPasswordController = asyncHandler(async (req: Request, res: Response) => {
  await resetPassword(req.body.token, req.body.password);
  res.json({ success: true, data: { message: 'Password reset successfully' } });
});