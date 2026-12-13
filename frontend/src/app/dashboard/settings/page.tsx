'use client';
import { useForm } from 'react-hook-form';
import { useState } from 'react';
import { api, download, list } from '@/lib/api';
import { useAccount } from '@/components/dashboard/shell';
import { useUpdate } from '@/components/dashboard/data';
import { Field, Select, useAction } from '@/components/ui/fields';
import { Button } from '@/components/ui/button';
export default function Settings() {
  const user = useAccount(),
    update = useUpdate(),
    a = useAction(),
    exp = useAction(),
    [section, set] = useState('profile');
  const { register, handleSubmit } = useForm({
    defaultValues: { fullName: user.fullName, ...user.preferences },
  });
  function save() {
    exp.run(async () => {
      const path = '/users/me/export?section=' + section;
      let result: unknown;
      if (['profile', 'business'].includes(section)) result = await api(path);
      else {
        const rows: unknown[] = [];
        let page = 1,
          more = true;
        while (more) {
          const r = await list<unknown>(path + '&limit=50&page=' + page);
          rows.push(...r.data);
          more = page++ < r.pagination.totalPages;
        }
        result = rows;
      }
      download(
        new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' }),
        'InvoiceSide-' + section + '.json',
      );
    });
  }
  return (
    <div className="stack max-w-2xl">
      <form
        method="post"
        className="panel stack"
        onSubmit={handleSubmit(({ fullName, ...preferences }) =>
          a.run(async () => {
            try {
              new Intl.DateTimeFormat(preferences.locale, { timeZone: preferences.timezone });
            } catch {
              throw Error('Use a valid locale and time zone.');
            }
            await api('/users/me', 'PATCH', { fullName, preferences });
            await update('account');
          }, 'Account updated.'),
        )}
      >
        <h2>Account</h2>
        <p className="hint">{user.email}</p>
        <Field label="Full name" required maxLength={100} {...register('fullName')} />
        <Select label="Theme" {...register('theme')}>
          <option value="system">System</option>
          <option value="dark">Dark</option>
          <option value="light">Light</option>
        </Select>
        <div className="pair">
          <Field label="Locale" required maxLength={35} {...register('locale')} />
          <Field label="Time zone" required maxLength={80} {...register('timezone')} />
        </div>
        {a.feedback}
        <Button type="submit" disabled={a.pending}>
          Save settings
        </Button>
      </form>
      <section className="panel stack">
        <h2>Export my data</h2>
        <p className="hint">
          Download a private JSON file for one category. Asset records contain metadata only.
        </p>
        <Select label="Category" value={section} onChange={(e) => set(e.target.value)}>
          {['profile', 'business', 'clients', 'invoices', 'signatures', 'assets', 'sessions', 'usage'].map(
            (v) => (
              <option key={v}>{v}</option>
            ),
          )}
        </Select>
        {exp.feedback}
        <Button variant="outline" disabled={exp.pending} onClick={save}>
          Download JSON
        </Button>
      </section>
    </div>
  );
}
