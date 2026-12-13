import { config } from 'dotenv';
import { z } from 'zod';

config({ quiet: true });

const port = z.coerce.number().int().min(1).max(65535);
const flag = z.enum(['true', 'false']).default('false').transform(value => value === 'true');
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess(value => value === '' ? undefined : value, schema.optional());
const origin = z.string().url().refine(value => {
  const parsed = URL.parse(value);
  return parsed !== null && ['http:', 'https:'].includes(parsed.protocol) && parsed.origin === value;
}, 'Expected an HTTP(S) origin without a path');
const duration = z.string().regex(/^[1-9]\d{0,7}[smhd]$/);

const envSchema = z.object({
  // Server
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: port.default(5000),
  APP_URL: origin,
  API_BASE_URL: origin,

  // Database
  MONGODB_URI: z.string().regex(/^mongodb(?:\+srv)?:\/\//),

  // JWT
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_ACCESS_EXPIRES_IN: duration.default('15m'),
  REFRESH_TOKEN_EXPIRES_IN: duration.default('7d'),

  // Cookies
  COOKIE_SECURE: flag,
  COOKIE_SAME_SITE: z.literal('strict').default('strict'),

  // CORS
  CORS_ORIGINS: z.string().transform(value => value.split(',').map(value => value.trim())).pipe(z.array(origin).min(1)),
  TRUST_PROXY_HOPS: z.coerce.number().int().min(0).max(5).default(0),

  // Encryption
  ENCRYPTION_KEY: z.string().regex(/^[a-f0-9]{64}$/i),

  // Email
  SMTP_HOST: optional(z.string().min(1)),
  SMTP_PORT: optional(port),
  SMTP_USER: optional(z.string().min(1)),
  SMTP_PASS: optional(z.string().min(1)),
  EMAIL_FROM: optional(z.string().email()),
  SUPPORT_EMAIL: optional(z.string().email()),

  // Storage
  STORAGE_ENDPOINT: optional(z.string().url()),
  STORAGE_REGION: optional(z.string().min(1)),
  STORAGE_BUCKET: optional(z.string().min(1)),
  STORAGE_ACCESS_KEY: optional(z.string().min(1)),
  STORAGE_SECRET_KEY: optional(z.string().min(1)),

  // Trash & Retention
  TRASH_RETENTION_DAYS: z.coerce.number().pipe(z.literal(30)).default(30),

  // Plans & Billing
  FREE_MONTHLY_INVOICE_LIMIT: z.coerce.number().int().nonnegative().default(5),
  PRO_MONTHLY_PRICE_MINOR: z.coerce.number().int().nonnegative().default(600),
  SUBSCRIPTION_CURRENCY: z.string().length(3).default('USD'),
  BILLING_ENABLED: flag,
  BILLING_PROVIDER: optional(z.string().min(1)),
  BILLING_API_KEY: optional(z.string().min(1)),
  BILLING_WEBHOOK_SECRET: optional(z.string().min(1)),
  BILLING_PRO_PRICE_ID: optional(z.string().min(1)),

  // Monitoring
  SENTRY_DSN: optional(z.string().url()),
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'http', 'verbose', 'debug', 'silly']).default('info'),

  // Google OAuth
  GOOGLE_AUTH_ENABLED: flag,
  GOOGLE_CLIENT_ID: optional(z.string().min(1)),
  GOOGLE_CLIENT_SECRET: optional(z.string().min(1)),
  GOOGLE_CALLBACK_URL: optional(z.string().url()),
}).superRefine((value, ctx) => {
  const check = (condition: boolean, path: string, message: string) => {
    if (!condition) ctx.addIssue({ code: 'custom', path: [path], message });
  };
  check(!value.BILLING_ENABLED, 'BILLING_ENABLED', 'Billing integration is unavailable');
  check(!value.GOOGLE_AUTH_ENABLED, 'GOOGLE_AUTH_ENABLED', 'Google authentication is unavailable');
  const smtp = [value.SMTP_HOST, value.SMTP_PORT, value.SMTP_USER, value.SMTP_PASS, value.EMAIL_FROM];
  if (value.NODE_ENV === 'production' || smtp.some(Boolean)) {
    check(smtp.every(Boolean), 'SMTP_HOST', 'Configure all SMTP settings and EMAIL_FROM together');
  }
  if (value.NODE_ENV === 'production') {
    check([value.APP_URL, value.API_BASE_URL, ...value.CORS_ORIGINS].every(url => url.startsWith('https://')), 'APP_URL', 'Production origins must use HTTPS');
    const options = new Map(Array.from(new URLSearchParams(value.MONGODB_URI.split('?')[1] ?? ''))
      .map(([name, val]) => [name.toLowerCase(), val.toLowerCase()]));
    const tls = value.MONGODB_URI.startsWith('mongodb+srv://') || options.get('tls') === 'true' || options.get('ssl') === 'true';
    check(tls && options.get('tls') !== 'false' && options.get('ssl') !== 'false' &&
      ['tlsallowinvalidcertificates', 'tlsallowinvalidhostnames', 'tlsinsecure'].every(name => !options.has(name) || options.get(name) === 'false'),
    'MONGODB_URI', 'Production MongoDB requires certificate-verified TLS');
    check(value.JWT_ACCESS_SECRET.length >= 64 && !value.JWT_ACCESS_SECRET.startsWith('replace_'), 'JWT_ACCESS_SECRET', 'Use a generated secret of at least 64 characters');
    check(value.JWT_ACCESS_EXPIRES_IN === '15m', 'JWT_ACCESS_EXPIRES_IN', 'Production access lifetime is 15m');
    check(value.REFRESH_TOKEN_EXPIRES_IN === '7d', 'REFRESH_TOKEN_EXPIRES_IN', 'Production refresh lifetime is 7d');
  }
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Invalid environment variables:');
  console.error(JSON.stringify(parsed.error.flatten().fieldErrors, null, 2));
  process.exit(1);
}

export const env = parsed.data;

export type Env = z.infer<typeof envSchema>;