'use client';
import { useState } from 'react';
import { api } from '@/lib/api';
import type { Business, Template } from '@/lib/domain';
import { useData, Status, useUpdate } from '@/components/dashboard/data';
import { Area, Select, Field, useAction } from '@/components/ui/fields';
import { Button } from '@/components/ui/button';
import { PartyFields, CurrencyField, businessParty } from '@/features/invoices/party';
export default function Page() {
  const q = useData<Business | null>('/business'),
    t = useData<Template[]>('/templates');
  return (
    <>
      <Status query={q} />
      <Status query={t} />
      {q.data !== undefined && t.data && <Profile initial={q.data} templates={t.data} />}
    </>
  );
}
function Profile({ initial, templates }: { initial: Business | null; templates: Template[] }) {
  const [b, set] = useState<Business>(
      initial ?? { name: '', defaultCurrency: 'USD', defaultTemplateId: 'classic' },
    ),
    a = useAction(),
    update = useUpdate();
  function patch(p: Partial<Business>) {
    set((old) => ({ ...old, ...p }));
  }
  return (
    <form
      method="post"
      className="panel stack max-w-3xl"
      onSubmit={(e) => {
        e.preventDefault();
        a.run(async () => {
          const result = await api<Business>('/business', 'PATCH', {
            ...b,
            email: b.email ?? null,
            website: b.website ?? null,
            logoAssetId: b.logoAssetId ?? null,
          });
          set(result);
          await update('/business');
        }, 'Business profile saved.');
      }}
    >
      <h2>Business profile</h2>
      <p className="hint">These details populate new invoices. Existing invoices stay unchanged.</p>
      <PartyFields business party={businessParty(b)} change={patch} />
      <h3>Defaults</h3>
      <CurrencyField
        value={b.defaultCurrency ?? 'USD'}
        change={(defaultCurrency) => patch({ defaultCurrency })}
      />
      <Select
        label="Template"
        value={b.defaultTemplateId ?? 'classic'}
        onChange={(e) => patch({ defaultTemplateId: e.target.value as Template['id'] })}
      >
        {templates.map((t) => (
          <option disabled={!t.available} key={t.id} value={t.id}>
            {t.name}
            {!t.available && ' · Pro'}
          </option>
        ))}
      </Select>
      <label>
        <input
          type="checkbox"
          checked={!!b.defaultTax}
          onChange={(e) => patch({ defaultTax: e.target.checked ? { name: 'Tax', percentage: '0' } : null })}
        />{' '}
        Apply manual tax by default
      </label>
      {b.defaultTax && (
        <div className="pair">
          <Field
            label="Tax label"
            value={b.defaultTax.name}
            maxLength={50}
            onChange={(e) => patch({ defaultTax: { ...b.defaultTax!, name: e.target.value } })}
          />
          <Field
            label="Tax percentage"
            value={b.defaultTax.percentage}
            onChange={(e) => patch({ defaultTax: { ...b.defaultTax!, percentage: e.target.value } })}
          />
        </div>
      )}
      <Area
        label="Default notes"
        maxLength={2000}
        value={b.defaultNotes ?? ''}
        onChange={(e) => patch({ defaultNotes: e.target.value })}
      />
      <Area
        label="Payment instructions"
        maxLength={2000}
        value={b.paymentInstructions ?? ''}
        onChange={(e) => patch({ paymentInstructions: e.target.value })}
      />
      {a.feedback}
      <Button type="submit" disabled={a.pending}>
        Save business
      </Button>
    </form>
  );
}
