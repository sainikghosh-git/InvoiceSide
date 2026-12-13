'use client';
import { useState } from 'react';
import { usePage, Pager, Status, useUpdate } from '@/components/dashboard/data';
import { Field, Modal, useAction } from '@/components/ui/fields';
import { Button } from '@/components/ui/button';
import { PartyFields } from '@/features/invoices/party';
import { api } from '@/lib/api';
import type { Client, Party } from '@/lib/domain';
import Link from 'next/link';
export default function Clients() {
  const [archived, show] = useState(false),
    [search, set] = useState(''),
    [page, go] = useState(1),
    [edit, open] = useState<{ id?: string; party: Party }>(),
    a = useAction(),
    update = useUpdate();
  const q = usePage<Client>(
    '/clients?archived=' + archived + '&search=' + encodeURIComponent(search) + '&page=' + page + '&limit=12',
  );
  function modify(client: Client, remove = false) {
    if (remove && !confirm('Delete this client? Invoice snapshots are preserved.')) return;
    a.run(
      async () => {
        await api(
          '/clients/' + client.id,
          remove ? 'DELETE' : 'PATCH',
          remove ? undefined : { archived: !archived },
        );
        await update('/clients');
      },
      remove ? 'Client deleted.' : archived ? 'Client restored.' : 'Client archived.',
    );
  }
  return (
    <div className="stack">
      <div className="row justify-between">
        <form
          method="post"
          className="row items-end"
          onSubmit={(e) => {
            e.preventDefault();
            set(String(new FormData(e.currentTarget).get('search')));
            go(1);
          }}
        >
          <Field name="search" label="Search clients" maxLength={80} />
          <Button variant="outline" type="submit">
            Search
          </Button>
        </form>
        <Button
          variant="outline"
          onClick={() => {
            show(!archived);
            go(1);
          }}
        >
          {archived ? 'Show active' : 'Show archived'}
        </Button>
        <Button onClick={() => open({ party: { name: '' } })}>Add client</Button>
      </div>
      <Status query={q} />
      {!edit && a.feedback}
      {q.data && (
        <>
          {!q.data.data.length && <p className="panel">No matching clients.</p>}
          {q.data.data.map((c) => (
            <article key={c.id} className="panel row justify-between break-all">
              <div>
                <h3>{c.name}</h3>
                <p className="hint">{[c.company, c.email].filter(Boolean).join(' · ')}</p>
              </div>
              <div className="row">
                <Link
                  className="textlink"
                  href={'/dashboard/invoices?search=' + encodeURIComponent(c.name.slice(0, 80))}
                >
                  Invoices by name
                </Link>
                <Button
                  variant="outline"
                  onClick={() => {
                    const { id, archivedAt: _date, ...party } = c;
                    open({ id, party });
                  }}
                >
                  Edit
                </Button>
                <Button variant="outline" disabled={a.pending} onClick={() => modify(c)}>
                  {archived ? 'Restore' : 'Archive'}
                </Button>
                <Button variant="danger" disabled={a.pending} onClick={() => modify(c, true)}>
                  Delete
                </Button>
              </div>
            </article>
          ))}
          <Pager data={q.data} go={go} />
        </>
      )}
      {edit && (
        <Modal title={edit.id ? 'Edit client' : 'Add client'} close={() => open(undefined)}>
          <form
            method="post"
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              a.run(async () => {
                await api(
                  '/clients' + (edit.id ? '/' + edit.id : ''),
                  edit.id ? 'PATCH' : 'POST',
                  edit.id ? { ...edit.party, email: edit.party.email ?? null } : edit.party,
                );
                open(undefined);
                if (!edit.id) {
                  show(false);
                  go(1);
                }
                await update('/clients');
              }, 'Client saved.');
            }}
          >
            <PartyFields party={edit.party} change={(party) => open({ ...edit, party })} />
            {a.feedback}
            <Button type="submit" disabled={a.pending}>
              Save client
            </Button>
          </form>
        </Modal>
      )}
    </div>
  );
}
