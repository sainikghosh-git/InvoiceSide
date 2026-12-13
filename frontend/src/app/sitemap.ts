export default function sitemap() {
  return ['', '/about', '/pricing', '/contact', '/terms', '/privacy'].map((path) => ({
    url: process.env.NEXT_PUBLIC_SITE_ORIGIN + path,
  }));
}
