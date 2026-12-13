import type { Metadata } from 'next';
export function meta(title: string, description: string, path: string): Metadata {
  return {
    title: path === '/' ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: 'InvoiceSide',
      type: 'website',
      images: ['/images/studio.webp'],
    },
  };
}
