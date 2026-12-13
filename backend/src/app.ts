import * as Sentry from '@sentry/node';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { logger } from './config/logger.js';
import { env } from './config/env.js';
import { globalRateLimit, authRateLimit, skipRateLimitForHealth } from './middleware/rateLimit.js';
import { errorHandler, notFoundHandler, asyncHandler } from './middleware/errorHandler.js';
import { attachRequestId } from './middleware/requireAuth.js';
import { connectDB, databaseReady } from './config/db.js';
import authRoutes from './modules/auth/auth.routes.js';
import userRoutes from './modules/users/user.routes.js';
import sessionRoutes from './modules/sessions/session.routes.js';

import { invoices, trash } from './modules/invoices/invoice.routes.js';
import { uploads, signatures } from './modules/assets/asset.routes.js';
import { business, clients } from './modules/profiles/profile.routes.js';
import { catalog } from './modules/catalog/catalog.routes.js';

Sentry.init({
  dsn: env.SENTRY_DSN,
  environment: env.NODE_ENV,
  defaultIntegrations: false,
  beforeSend(event) {
    delete event.request;
    delete event.user;
    delete event.extra;
    delete event.breadcrumbs;
    return event;
  },
});

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', env.TRUST_PROXY_HOPS || false);
app.use(attachRequestId);
app.use((req, res, next) => {
  res.once('finish', () => {
    logger.http('request', { requestId: req.requestId, method: req.method, status: res.statusCode });
  });
  next();
});

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      connectSrc: ["'self'"],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"],
    },
  },
  crossOriginEmbedderPolicy: false,
}));

app.use(cors({
  origin: env.CORS_ORIGINS,
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Idempotency-Key'],
}));

app.use((req, res, next) => {
  if (skipRateLimitForHealth(req)) return next();
  globalRateLimit(req, res, next);
});
app.use('/api/v1', (_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});
app.use(express.json({ limit: '10kb', inflate: false }));
app.use(cookieParser());

app.use('/api/v1/auth', authRateLimit, authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/sessions', sessionRoutes);
app.use('/api/v1/invoices', invoices);
app.use('/api/v1/trash', trash);
app.use('/api/v1/uploads', uploads);
app.use('/api/v1/signatures', signatures);
app.use('/api/v1/business', business);
app.use('/api/v1/clients', clients);
app.use('/api/v1', catalog);

app.get('/health', asyncHandler(async (_req, res) => {
  res.json({ success: true, data: { status: 'ok', timestamp: new Date().toISOString() } });
}));

app.get('/ready', asyncHandler(async (_req, res) => {
  const dbConnected = await databaseReady();
  if (!dbConnected) {
    res.status(503).json({ success: false, error: { code: 'SERVICE_UNAVAILABLE', message: 'Database not connected' } });
    return;
  }
  res.json({ success: true, data: { status: 'ready', database: 'connected', timestamp: new Date().toISOString() } });
}));

app.use(notFoundHandler);
app.use(errorHandler);

export { app, connectDB };