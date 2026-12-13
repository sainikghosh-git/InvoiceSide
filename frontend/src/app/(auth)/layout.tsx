import Link from 'next/link';
import { Brand } from '@/components/brand';
export const metadata = { robots: { index: false, follow: false } };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <main
      id="content"
      className="min-h-dvh grid place-items-center px-4 py-12"
      style={{ background: 'radial-gradient(ellipse at 85% 0%,#0734db,#060d3d 50%,#08090d)' }}
    >
      <div className="stack w-full max-w-md">
        <Link className="mx-auto mb-4" href="/">
          <Brand />
        </Link>
        {children}
      </div>
    </main>
  );
}
