'use client';
import { useState } from 'react';
import { api, notifyChange, clearIdentity } from '@/lib/api';
import { usePage, useUpdate, Status, Pager } from '@/components/dashboard/data';
import { Field, useAction } from '@/components/ui/fields';
import { Button } from '@/components/ui/button';
import { passwordSchema } from '@/features/auth/form';
type Session = { id: string; userAgent: string; createdAt: string; expiresAt: string; isCurrent: boolean };
export default function Security() {
  const [page, go] = useState(1),
    q = usePage<Session>('/users/me/sessions?limit=8&page=' + page),
    update = useUpdate(),
    a = useAction(),
    pwd = useAction(),
    del = useAction();
  function revoke(id = '') {
    if (confirm('Revoke ' + (id ? 'this session' : 'all other sessions') + '?'))
      a.run(async () => {
        await api('/users/me/sessions' + (id ? '/' + id : ''), 'DELETE');
        await update('/users/me/sessions');
      }, 'Sessions updated.');
  }
  function leave() {
    notifyChange();
    clearIdentity();
  }
  return (
    <div className="stack max-w-3xl">
      <section className="panel stack">
        <div className="row justify-between">
          <h2>Active sessions</h2>
          <Button variant="outline" onClick={() => revoke()} disabled={a.pending}>
            Revoke others
          </Button>
        </div>
        <Status query={q} />
        {a.feedback}
        {q.data?.data.map((s) => (
          <div className="stack border-t border-line pt-4" key={s.id}>
            <p className="hint">
              {s.userAgent || 'Unknown device'} · Expires {s.expiresAt.slice(0, 10)}
            </p>
            {s.isCurrent ? (
              <b>This session</b>
            ) : (
              <Button variant="outline" onClick={() => revoke(s.id)} disabled={a.pending}>
                Revoke
              </Button>
            )}
          </div>
        ))}
        {q.data && <Pager data={q.data} go={go} />}
      </section>
      <form
        method="post"
        className="panel stack"
        onSubmit={(e) => {
          e.preventDefault();
          const v = new FormData(e.currentTarget);
          pwd.run(async () => {
            if (
              !passwordSchema.safeParse(v.get('newPassword')).success ||
              v.get('newPassword') !== v.get('confirm')
            )
              throw Error('Use matching passwords of at least 12 characters and at most 72 UTF-8 bytes.');
            await api('/users/me/change-password', 'POST', {
              currentPassword: v.get('currentPassword'),
              newPassword: v.get('newPassword'),
            });
            leave();
          });
        }}
      >
        <h2>Change password</h2>
        <p className="hint">This signs you out on all devices.</p>
        {['Current password', 'New password', 'Confirm password'].map((label, i) => (
          <Field
            key={label}
            required
            type="password"
            autoComplete={i ? 'new-password' : 'current-password'}
            label={label}
            name={['currentPassword', 'newPassword', 'confirm'][i]}
          />
        ))}
        {pwd.feedback}
        <Button disabled={pwd.pending} type="submit">
          Change password
        </Button>
      </form>
      <details className="panel">
        <summary>Request account deletion</summary>
        <form
          method="post"
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            const v = new FormData(e.currentTarget);
            if (
              v.get('confirmText') === 'DELETE MY ACCOUNT' &&
              confirm('Deactivate this account and revoke all sessions now?')
            )
              del.run(async () => {
                await api('/users/me', 'DELETE', Object.fromEntries(v));
                leave();
              });
          }}
        >
          <p>
            Export your data first. This immediately deactivates access. Final erasure is pending retention
            review.
          </p>
          <Field label="Password" type="password" name="password" required autoComplete="current-password" />
          <Field label="Type DELETE MY ACCOUNT" name="confirmText" required pattern="DELETE MY ACCOUNT" />
          {del.feedback}
          <Button variant="danger" disabled={del.pending} type="submit">
            Deactivate and request deletion
          </Button>
        </form>
      </details>
    </div>
  );
}
