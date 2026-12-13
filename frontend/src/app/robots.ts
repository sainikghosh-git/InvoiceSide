export default function robots() {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/dashboard',
        '/api/',
        '/login',
        '/signup',
        '/verify-email',
        '/reset-password',
        '/forgot-password',
      ],
    },
    sitemap: process.env.NEXT_PUBLIC_SITE_ORIGIN + '/sitemap.xml',
  };
}
