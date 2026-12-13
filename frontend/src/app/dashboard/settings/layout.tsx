'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
export default function Layout({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return (
    <>
      <nav className="subnav" aria-label="Settings">
        {['Account', 'Business', 'Security', 'Billing'].map((name, i) => {
          const url = '/dashboard/settings' + (i ? '/' + name.toLowerCase() : '');
          return (
            <Link key={name} href={url} aria-current={path === url ? 'page' : undefined}>
              {name}
            </Link>
          );
        })}
      </nav>
      {children}
    </>
  );
}
