import { rateLimit } from 'express-rate-limit';
import { Request, Response } from 'express';

const getRateLimitConfig = (windowMs: number, max: number, message?: string) => ({
  windowMs,
  max,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: message || 'Too many requests, please try again later',
    },
  },
  handler: (_req: Request, res: Response) => {
    res.status(429).json({
      success: false,
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: message || 'Too many requests, please try again later',
      },
    });
  },
});

export const globalRateLimit = rateLimit(
  getRateLimitConfig(60_000, 100)
);

export const authRateLimit = rateLimit(
  getRateLimitConfig(60_000, 25, 'Too many authentication attempts, please try again later')
);

export const strictAuthRateLimit = rateLimit(
  getRateLimitConfig(15 * 60_000, 5, 'Too many attempts, please try again in 15 minutes')
);

export const uploadRateLimit = rateLimit(
  getRateLimitConfig(60_000, 10, 'Too many uploads, please try again later')
);

export const pdfRateLimit = rateLimit(
  getRateLimitConfig(60_000, 20, 'Too many PDF generations, please try again later')
);

export const contactRateLimit = rateLimit(
  getRateLimitConfig(60_000, 5, 'Too many contact requests, please try again later')
);

export function skipRateLimitForHealth(req: Request): boolean {
  return ['GET', 'HEAD'].includes(req.method) && ['/health', '/ready'].includes(req.path);
}