import Link from 'next/link';
import { Brand } from '@/components/brand';
import { PenLine } from 'lucide-react';
import './auth.css';

export const metadata = { robots: { index: false, follow: false } };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <main id="content" className="auth-shell">
      <aside className="auth-stage">
        <Link href="/">
          <Brand />
        </Link>
        <div className="auth-art" aria-hidden="true">
          <p>
            From first draft
            <br />
            to <em>final signature.</em>
          </p>
          <div className="auth-rig">
            <div className="auth-sheet">
              <div className="row justify-between">
                <b>Studio North</b>
                <span>INV-0042</span>
              </div>
              <strong>Invoice</strong>
              <div className="row justify-between">
                <span>Fieldwork Design</span>
                <span>USD</span>
              </div>
              <div className="row justify-between">
                <span>Brand identity</span>
                <span>950.00</span>
              </div>
              <div className="row justify-between">
                <span>Art direction</span>
                <span>300.00</span>
              </div>
              <div className="row justify-between">
                <b>Total</b>
                <b>$1,250.00</b>
              </div>
              <i>Alex Lee</i>
            </div>
            <div className="auth-chip">
              <PenLine size={18} /> Signature
            </div>
          </div>
        </div>
      </aside>
      <div className="auth-content">
        {children}
        <footer className="row">
          <Link href="/privacy">Privacy Policy</Link>
          <Link href="/terms">Terms of Service</Link>
        </footer>
      </div>
    </main>
  );
}
