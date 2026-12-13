'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ChevronDown, Menu, Search, X, ArrowUpRight } from 'lucide-react';
import { Brand } from '@/components/brand';
import { Modal, Field } from '@/components/ui/fields';
const links = [
  ['Home', '/'],
  ['Features', '/#features'],
  ['Templates', '/#templates'],
  ['How it works', '/#workflow'],
  ['About', '/about'],
  ['Pricing', '/pricing'],
  ['Contact', '/contact'],
  ['FAQ', '/#faq'],
  ['Log in', '/login'],
  ['Get started free', '/signup'],
  ['Privacy', '/privacy'],
  ['Terms', '/terms'],
];
export default function Navigation() {
  const [open, set] = useState(''),
    [q, search] = useState('');
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === 'Escape') set('');
      if (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        set('search');
      }
    }
    function outside(e: MouseEvent) {
      if (!(e.target as Element).closest('.navigation-root')) set('');
    }
    document.addEventListener('keydown', key);
    document.addEventListener('pointerdown', outside);
    return () => {
      document.removeEventListener('keydown', key);
      document.removeEventListener('pointerdown', outside);
    };
  }, []);
  const link = ([name, href]: string[]) => (
    <Link href={href} key={href} onClick={() => set('')}>
      {name}
    </Link>
  );
  const toggle = (id: string) => set(open === id ? '' : id);
  return (
    <header className="rail">
      <Link href="/" onClick={() => set('')}>
        <Brand />
      </Link>
      <nav aria-label="Main" className="wide">
        {link(links[0])}
        <div className="relative">
          <button className="row" onClick={() => toggle('features')} aria-expanded={open === 'features'}>
            Features <ChevronDown size={14} />
          </button>
          {open === 'features' && (
            <div className="pop">
              {links.slice(1, 4).map(link)}
              {link(links[7])}
            </div>
          )}
        </div>
        {links.slice(4, 7).map(link)}
      </nav>
      <div className="row ml-auto">
        <button
          aria-label="Search site ⌘ K"
          aria-keyshortcuts="Meta+k Control+k"
          className="finder"
          onClick={() => {
            search('');
            set('search');
          }}
        >
          <Search size={17} />
          <kbd>⌘ K</kbd>
        </button>
        <Link className="wide" href="/login">
          Log in
        </Link>
        <Link className="nav-cta" href="/signup">
          Get started free <ArrowUpRight size={15} />
        </Link>
        <button
          aria-label="Menu"
          aria-expanded={open === 'mobile'}
          className="hamburger"
          onClick={() => toggle('mobile')}
        >
          {open === 'mobile' ? <X /> : <Menu />}
        </button>
      </div>
      {open === 'mobile' && (
        <nav className="pop mobile" aria-label="Mobile">
          {links.slice(0, 10).map(link)}
        </nav>
      )}
      {open === 'search' && (
        <Modal title="Find a page" close={() => set('')}>
          <Field label="Search InvoiceSide" value={q} onChange={(e) => search(e.target.value)} />
          <nav className="stack mt-5">
            {links.filter(([name]) => name.toLowerCase().includes(q.toLowerCase())).map(link)}
            {!links.some(([name]) => name.toLowerCase().includes(q.toLowerCase())) && <p>No pages found.</p>}
          </nav>
        </Modal>
      )}
    </header>
  );
}
