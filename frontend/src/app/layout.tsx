import type { Metadata } from 'next';
import '@fontsource-variable/inter';
import '@fontsource/barlow-condensed/latin-700.css';
import './globals.css';
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_ORIGIN!),
  title: { default: 'InvoiceSide — Free Online Invoice Generator', template: '%s | InvoiceSide' },
  description:
    'Create and download professional invoices with custom templates, international currencies, manual taxes and signatures.',
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#content">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
