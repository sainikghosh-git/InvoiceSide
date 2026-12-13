import { Brand } from '@/components/brand';
import Link from 'next/link';
import { FooterContact } from '@/components/marketing/contact';
const groups = [
  ['Product', 'Features', 'Templates', 'Pricing', 'FAQ'],
  ['Workspace', 'Dashboard', 'Invoices', 'Clients', 'Trash'],
  ['Company', 'About', 'Contact', 'Privacy', 'Terms'],
  ['Account', 'Sign up', 'Log in', 'Recovery', 'Settings'],
];
const routes = [
  ['/#features', '/#templates', '/pricing', '/#faq'],
  ['/dashboard', '/dashboard/invoices', '/dashboard/clients', '/dashboard/trash'],
  ['/about', '/contact', '/privacy', '/terms'],
  ['/signup', '/login', '/forgot-password', '/dashboard/settings'],
];
export default function Footer() {
  return (
    <footer className="rail">
      <div>
        <Link href="/">
          <Brand />
        </Link>
        <p>Professional invoices for independent work.</p>
        <FooterContact />
        <small>© {new Date().getFullYear()} InvoiceSide</small>
      </div>
      {groups.map(([name, ...links], i) => (
        <div key={name}>
          <b>{name}</b>
          {links.map((label, j) => (
            <Link key={label} href={routes[i][j]}>
              {label}
            </Link>
          ))}
        </div>
      ))}
    </footer>
  );
}
