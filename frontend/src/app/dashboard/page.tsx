'use client';
import Link from 'next/link';
import { useData, Status } from '@/components/dashboard/data';
import { Head, Row } from '@/components/dashboard/rows';
import { useAccount } from '@/components/dashboard/shell';
import type { Usage, Invoice } from '@/lib/domain';
import { UsageMeter } from '@/components/dashboard/usage';
type Summary = {
  active: number;
  published: number;
  drafts: number;
  archived: number;
  monthlyUsage: Usage;
  recent: (Pick<Invoice, 'createdAt' | 'currency' | 'invoiceNumber' | 'status'> & {
    _id: string;
    clientName: string;
    document: { dueDate: string | null };
    totals: { totalMinor: string };
  })[];
};
export default function Overview() {
  const q = useData<Summary>('/dashboard/summary'),
    user = useAccount(),
    s = q.data;
  if (!s) return <Status query={q} />;
  return (
    <div className="stack">
      <div className="stats">
        {(
          [
            ['Active', 'invoices', s.active],
            ['Drafts', 'drafts', s.drafts],
            ['Published', 'published', s.published],
            ['Archived', 'archived', s.archived],
          ] as const
        ).map(([title, path, count]) => (
          <Link key={path} className="panel" href={'/dashboard/' + path}>
            <span className="hint">{title}</span>
            <b>{count}</b>
          </Link>
        ))}
      </div>
      <UsageMeter usage={s.monthlyUsage} />
      <div className="row justify-between mt-4">
        <h2>Recent invoices</h2>
        <Link className="textlink" href="/dashboard/invoices">
          View all
        </Link>
      </div>
      {!s.recent.length ? (
        <div className="panel stack">
          <h3>Your first invoice starts here.</h3>
          <p className="hint">Set up your business details once or enter them in a draft.</p>
          <Link className="textlink" href="/dashboard/settings/business">
            Set up business profile
          </Link>
        </div>
      ) : (
        <div className="table-wrap" role="region" aria-label="Recent invoices" tabIndex={0}>
          <table className="invoice-ledger">
            <Head />
            <tbody>
              {s.recent.map((item) => (
                <Row item={item} key={item._id} locale={user.preferences.locale}>
                  <td>
                    <Link
                      className="textlink"
                      href={'/dashboard/invoices/' + item._id + (item.status === 'draft' ? '/edit' : '')}
                    >
                      {item.status === 'draft' ? 'Edit' : 'View'}
                    </Link>
                  </td>
                </Row>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
