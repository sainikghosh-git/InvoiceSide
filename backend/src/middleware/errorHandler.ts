import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { NotFoundError } from '../utils/ownershipCheck.js';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import * as Sentry from '@sentry/node';

export interface ApiError extends Error {
  statusCode?: number;
  code?: string;
  fields?: Record<string, string[]>;
}

export class ValidationError extends Error {
  public readonly fields: Record<string, string[]>;

  constructor(message: string, fields: Record<string, string[]>) {
    super(message);
    this.name = 'ValidationError';
    this.fields = fields;
  }
}

export class UnauthorizedError extends Error {
  public readonly code?: string;

  constructor(message = 'Unauthorized', code?: string) {
    super(message);
    this.name = 'UnauthorizedError';
    this.code = code;
  }
}

export class ForbiddenError extends Error {
  public readonly code?: string;

  constructor(message = 'Forbidden', code?: string) {
    super(message);
    this.name = 'ForbiddenError';
    this.code = code;
  }
}

export class ConflictError extends Error {
  constructor(message = 'Conflict', public readonly code = 'CONFLICT') {
    super(message);
    this.name = 'ConflictError';
  }
}

export class GoneError extends Error {
  constructor() {
    super('Trash recovery period has expired');
    this.name = 'GoneError';
  }
}

export class RateLimitError extends Error {
  constructor(message = 'Too many requests') {
    super(message);
    this.name = 'RateLimitError';
  }
}

export class UnsupportedMediaError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UnsupportedMediaError';
  }
}

export class ServiceUnavailableError extends Error {
  constructor(message = 'Service temporarily unavailable') {
    super(message);
    this.name = 'ServiceUnavailableError';
  }
}

function formatZodError(error: ZodError): Record<string, string[]> {
  const fields: Record<string, string[]> = {};

  for (const issue of error.issues) {
    const path = issue.path.join('.');
    if (!fields[path]) {
      fields[path] = [];
    }
    fields[path].push(issue.message);
  }

  return fields;
}

export function errorHandler(
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (res.headersSent) return next(error);

  let statusCode = 500;
  let code = 'INTERNAL_ERROR';
  let message = 'An unexpected error occurred';
  let fields: Record<string, string[]> | undefined;

  if ('type' in error && error.type === 'entity.too.large') {
    statusCode = 413;
    code = 'PAYLOAD_TOO_LARGE';
    message = 'Request body exceeds the size limit';
  } else if ('type' in error && error.type === 'entity.parse.failed') {
    statusCode = 400;
    code = 'INVALID_REQUEST';
    message = 'Malformed JSON request body';
  } else if ('type' in error && ['encoding.unsupported', 'charset.unsupported'].includes(String(error.type))) {
    statusCode = 415;
    code = 'UNSUPPORTED_MEDIA_TYPE';
    message = 'Unsupported request body encoding';
  } else if (error instanceof ZodError) {
    statusCode = 400;
    code = 'VALIDATION_ERROR';
    message = 'Validation failed';
    fields = formatZodError(error);
  } else if (error instanceof ValidationError) {
    statusCode = 400;
    code = 'VALIDATION_ERROR';
    message = error.message;
    fields = error.fields;
  } else if (error instanceof UnauthorizedError) {
    statusCode = 401;
    code = error.code ?? 'UNAUTHORIZED';
    message = error.message;
  } else if (error instanceof ForbiddenError) {
    statusCode = 403;
    code = error.code ?? 'FORBIDDEN';
    message = error.message;
  } else if (error instanceof NotFoundError) {
    statusCode = 404;
    code = 'NOT_FOUND';
    message = 'Resource not found';
  } else if (error instanceof ConflictError) {
    statusCode = 409;
    code = error.code;
    message = error.message;
  } else if (error instanceof GoneError) {
    statusCode = 410;
    code = 'TRASH_RECOVERY_EXPIRED';
    message = error.message;
  } else if (error instanceof RateLimitError) {
    statusCode = 429;
    code = 'RATE_LIMIT_EXCEEDED';
    message = error.message;
  } else if (error instanceof UnsupportedMediaError) {
    statusCode = 415;
    code = 'UNSUPPORTED_FILE_TYPE';
    message = error.message;
  } else if (error instanceof ServiceUnavailableError) {
    statusCode = 503;
    code = 'SERVICE_UNAVAILABLE';
    message = error.message;
  } else if (error.name === 'MongoServerError' && (error as ApiError & { code?: number }).code === 11000) {
    statusCode = 409;
    code = 'CONFLICT';
    message = 'A resource with this value already exists';
  } else if (error.name === 'ValidationError' || error.name === 'CastError') {
    statusCode = 400;
    code = 'VALIDATION_ERROR';
    message = 'Invalid request data';
  } else if (error.name === 'JsonWebTokenError') {
    statusCode = 401;
    code = 'TOKEN_INVALID';
    message = 'Invalid token';
  } else if (error.name === 'TokenExpiredError') {
    statusCode = 401;
    code = 'TOKEN_EXPIRED';
    message = 'Access token expired';
  }

  const response: Record<string, unknown> = {
    success: false,
    error: {
      code,
      message,
    },
  };

  if (fields) {
    (response.error as Record<string, unknown>).fields = fields;
  }

  if (statusCode >= 500) {
    logger.error('request failed', { requestId: req.requestId, status: statusCode, code });
    if (env.NODE_ENV === 'production' && statusCode === 500) {
      Sentry.captureMessage('Unhandled API error', { level: 'error', tags: { requestId: req.requestId } });
    }
  }
  res.status(statusCode).json(response);
}

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: 'Route not found',
    },
  });
}

export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>
): (req: Request, res: Response, next: NextFunction) => void {
  return (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}