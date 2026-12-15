'use client';
import { useState } from 'react';
import { usePage, Status, Pager } from '@/components/dashboard/data';
import { Head, Row, Badge } from '@/components/dashboard/rows';
import { useAccount } from '@/components/dashboard/shell';
import { Button } from '@/components/ui/button';
import { Field, Select, Modal } from '@/components/ui/fields';
import { CURRENCIES } from '@invoiceside/shared/constants';
import { type Invoice, displayMoney } from '@/lib/domain';
import { Actions } from './actions';
export default function Invoices({ filter = '' }: { filter?: string }) {
  const trash = filter === 'trash',
    [page, go] = useState(1),
    initial =
      new URLSearchParams(typeof window === 'undefined' ? '' : window.location.search)
        .get('search')
        ?.slice(0, 80) ?? '',
    [query, set] = useState(initial ? '&search=' + encodeURIComponent(initial) : ''),
    [currency, code] = useState(''),
    [item, open] = useState<Invoice>(),
    [error, fail] = useState('');
  const user = useAccount(),
    q = usePage<Invoice>(
      (trash ? '/trash' : '') +
        '/invoices?page=' +
        page +
        '&limit=12' +
        (filter && !trash ? '&status=' + filter : '') +
        query,
    );
  return (
    <div className="stack">
      {trash && (
        <p className="hint">
          Restore to the previous status within 30 days. Expired drafts are removed during cleanup. Finalized
          invoices stay on retention hold.
        </p>
      )}
      <form
        method="post"
        className="filters panel"
        onSubmit={(e) => {
          e.preventDefault();
          const params = new URLSearchParams();
          new FormData(e.currentTarget).forEach((v, k) => {
            if (v) params.set(k, String(v));
          });
          if (params.has('from') && params.has('to') && params.get('from')! > params.get('to')!) {
            fail('End date must follow start date.');
            return;
          }
          fail('');
          go(1);
          set('&' + params);
        }}
        onReset={(e) => {
          e.currentTarget.querySelector<HTMLInputElement>('[name=search]')!.defaultValue = '';
          fail('');
          set('');
          go(1);
          code('');
        }}
      >
        <Field name="search" defaultValue={initial} label="Client or number" maxLength={80} />
        {(!filter || trash) && (
          <Select name="status" label="Status">
            <option value="">All statuses</option>
            {['draft', 'published', 'archived'].map((s) => (
              <option value={s} key={s}>
                {s}
              </option>
            ))}
          </Select>
        )}
        <Field name="from" type="date" label="Issued from" />
        <Field name="to" type="date" label="Issued through" />
        <Select label="Currency" name="currency" value={currency} onChange={(e) => code(e.target.value)}>
          <option value="">All currencies</option>
          {CURRENCIES.map((c) => (
            <option key={c.code}>{c.code}</option>
          ))}
        </Select>
        <Select key={currency} name="sort" label="Sort">
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="amount" disabled={!currency}>
            Highest amount
          </option>
        </Select>
        <div className="row">
          <Button type="submit">Apply</Button>
          <Button variant="ghost" type="reset">
            Clear
          </Button>
        </div>
      </form>
      {error && (
        <p role="alert" className="fail">
          {error}
        </p>
      )}
      <Status query={q} />
      {q.data && (
        <>
          {!q.data.data.length ? (
            <div className="panel">No matching invoices.</div>
          ) : (
            <div className="table-wrap" role="region" aria-label="Invoice list" tabIndex={0}>
              <table className={trash ? 'invoice-ledger recovery' : 'invoice-ledger'}>
                {trash ? (
                  <thead>
                    <tr>
                      {[
                        'Number',
                        'Client',
                        'Deleted',
                        'Recovery left',
                        'Amount',
                        'Previous state',
                        'Actions',
                      ].map((h) => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                ) : (
                  <Head />
                )}
                <tbody>
                  {q.data.data.map((i) => {
                    const actions = (
                      <td>
                        <Button size="small" variant="outline" onClick={() => open(i)}>
                          Actions
                        </Button>
                      </td>
                    );
                    return trash ? (
                      <tr key={i.id}>
                        <td>{i.invoiceNumber || 'Draft'}</td>
                        <td>{i.document.clientSnapshot.name || '—'}</td>
                        <td>{i.deletedAt?.slice(0, 10)}</td>
                        <td title={i.purgeAt || ''}>
                          {Math.max(0, Math.ceil((Date.parse(i.purgeAt!) - Date.now()) / 86400000))} days
                        </td>
                        <td>{displayMoney(i.totals.totalMinor, i.currency, user.preferences.locale)}</td>
                        <td>
                          <Badge status={i.previousStatus || i.status} />
                        </td>
                        {actions}
                      </tr>
                    ) : (
                      <Row key={i.id} item={i} locale={user.preferences.locale}>
                        {actions}
                      </Row>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          <Pager data={q.data} go={go} />
        </>
      )}
      {item && (
        <Modal title={item.invoiceNumber || 'Draft actions'} close={() => open(undefined)}>
          <Actions item={item} close={() => open(undefined)} />
        </Modal>
      )}
    </div>
  );
}
