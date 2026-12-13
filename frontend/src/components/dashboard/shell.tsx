'use client';
import { createContext, useContext, useState, useEffect } from 'react';
import { QueryClient, QueryClientProvider, useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Archive,
  FilePenLine,
  FileCheck,
  Files,
  LayoutDashboard,
  Shapes,
  Users,
  Trash2,
  Settings,
  Menu,
  X,
  Plus,
  LogOut,
  ArrowUpRight,
} from 'lucide-react';
import { api, publicApi, clearIdentity, notifyChange, ApiError } from '@/lib/api';
import type { User } from '@/lib/domain';
import { Button, buttonVariants } from '@/components/ui/button';
import { Feedback, useAction } from '@/components/ui/fields';
import { Brand } from '@/components/brand';
const Account = createContext<User | null>(null);
export const useAccount = () => useContext(Account)!;
const links = [
  ['', 'Overview', LayoutDashboard],
  ['invoices', 'All invoices', Files],
  ['drafts', 'Drafts', FilePenLine],
  ['published', 'Published', FileCheck],
  ['archived', 'Archived', Archive],
  ['templates', 'Templates', Shapes],
  ['clients', 'Clients', Users],
  ['trash', 'Trash', Trash2],
  ['settings', 'Settings', Settings],
] as const;
export function Shell({ children }: { children: React.ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { retry: false, refetchOnWindowFocus: false, staleTime: 15000 },
          mutations: { retry: false },
        },
      }),
  );
  return (
    <QueryClientProvider client={client}>
      <Guard>{children}</Guard>
    </QueryClientProvider>
  );
}
function Guard({ children }: { children: React.ReactNode }) {
  const qc = useQueryClient(),
    path = usePathname(),
    router = useRouter(),
    [open, set] = useState(false),
    a = useAction();
  const [ended, end] = useState(false);
  useEffect(() => {
    if (!open) return;
    const first = document.querySelector<HTMLElement>('.sidebar a');
    first?.focus();
    function close(e: PointerEvent) {
      if (!(e.target as Element).closest('.sidebar')) set(false);
    }
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [open]);
  const user = useQuery({
    queryKey: ['account'],
    queryFn: () => api<User>('/users/me'),
    enabled: !ended,
    staleTime: Infinity,
  });
  useEffect(() => {
    function leave() {
      end(true);
      qc.clear();
      router.replace('/login?from=' + encodeURIComponent(path));
    }
    const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('invoice-session') : null;
    if (channel) channel.onmessage = () => clearIdentity();
    function restore(e: PageTransitionEvent) {
      if (e.persisted) location.reload();
    }
    window.addEventListener('session-ended', leave);
    window.addEventListener('pageshow', restore);
    if (user.error instanceof ApiError && user.error.status === 401) leave();
    return () => {
      window.removeEventListener('session-ended', leave);
      window.removeEventListener('pageshow', restore);
      channel?.close();
    };
  }, [qc, path, router, user.error]);
  useEffect(() => {
    set(false);
  }, [path]);
  if (ended || user.isPending)
    return (
      <main className="p-10" role="status">
        Checking session…
      </main>
    );
  if (!user.data)
    return (
      <main className="panel stack m-8">
        <Feedback error={user.error} />
        <Button onClick={() => user.refetch()}>Retry</Button>
      </main>
    );
  const me = user.data,
    section = path.split('/')[2] || '',
    title = links.find((l) => l[0] === section)?.[1] ?? 'Workspace';
  const editor = path.endsWith('/edit') || path.endsWith('/new');
  function logout() {
    if (!canLeave()) return;
    a.run(async () => {
      await publicApi('/auth/logout', {});
      notifyChange();
      clearIdentity();
    });
  }
  return (
    <Account.Provider key={me._id} value={me}>
      <div
        className={'workspace ' + me.preferences.theme}
        onKeyDown={(e) => {
          if (e.key === 'Escape') set(false);
        }}
      >
        <aside className={'sidebar ' + (open ? 'opened' : '')}>
          <div className="row justify-between">
            <Link href="/">
              <Brand />
            </Link>
            <button aria-label="Close menu" className="mobile-only" onClick={() => set(false)}>
              <X />
            </button>
          </div>
          <nav>
            {links.map(([route, name, Icon]) => (
              <Link
                aria-current={section === route ? 'page' : undefined}
                key={name}
                href={'/dashboard' + (route ? '/' + route : '')}
              >
                <Icon />
                {name}
              </Link>
            ))}
          </nav>
          <Link className={buttonVariants({ variant: 'lime' })} href="/dashboard/settings/billing">
            {me.plan === 'free' ? 'Explore Pro' : 'Plan & usage'}
            <ArrowUpRight size={16} />
          </Link>
          <div className="account">
            <b>{me.fullName}</b>
            <span>{me.email}</span>
            <button className="row" onClick={logout} disabled={a.pending}>
              <LogOut size={17} />
              Log out
            </button>
            {a.feedback}
          </div>
        </aside>
        <div className="work-area" inert={open}>
          <header className="work-head">
            <button
              className="mobile-only"
              aria-expanded={open}
              aria-label="Open menu"
              onClick={() => set(!open)}
            >
              <Menu />
            </button>
            <h1>{editor ? 'Invoice editor' : title}</h1>
            {!editor && (
              <Link className={buttonVariants({ className: 'ml-auto' })} href="/dashboard/invoices/new">
                <Plus size={17} />
                Create invoice
              </Link>
            )}
          </header>
          <main id="content" key={path} className="work-main">
            {children}
          </main>
        </div>
      </div>
    </Account.Provider>
  );
}
export function canLeave() {
  return (
    !document.querySelector('[data-unsaved=true]') ||
    window.confirm('Leave without saving your latest changes?')
  );
}
