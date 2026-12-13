import type { NextConfig } from 'next';
import { z } from 'zod';
const origin = z.url().refine((value) => {
  const u = new URL(value);
  return (
    u.origin === value &&
    (u.protocol === 'https:' || (u.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(u.hostname)))
  );
});
const api = origin.parse(process.env.API_ORIGIN || 'http://127.0.0.1:5001');
const app = origin.parse(process.env.APP_ORIGIN || 'http://localhost:3000');
const config: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  logging: false,
  env: { NEXT_PUBLIC_SITE_ORIGIN: app },
  async rewrites() {
    return [{ source: '/api/v1/:path*', destination: api + '/api/v1/:path*' }];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Referrer-Policy', value: 'no-referrer' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          {
            key: 'Content-Security-Policy',
            value:
              "default-src 'self'; script-src 'self' 'unsafe-inline'" +
              (process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : '') +
              "; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; frame-src blob:; object-src 'none'; frame-ancestors 'none'; form-action 'self'; base-uri 'none'",
          },
        ],
      },
      {
        source: '/dashboard/:path*',
        headers: [
          { key: 'Cache-Control', value: 'private, no-store' },
          { key: 'X-Robots-Tag', value: 'noindex' },
        ],
      },
    ];
  },
};
export default config;
