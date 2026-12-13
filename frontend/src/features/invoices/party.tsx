'use client';
import { useState, useEffect } from 'react';
import { Field, Select } from '@/components/ui/fields';
import { AssetField } from '@/features/signatures/assets';
import type { Party, Client, Business } from '@/lib/domain';
import { type Currency } from '@invoiceside/shared/constants';
import { usePage, Pager, Status, useData } from '@/components/dashboard/data';
import { Button } from '@/components/ui/button';
export function PartyFields({
  party: p,
  business = false,
  change,
}: {
  party: Party;
  business?: boolean;
  change: (p: Party) => void;
}) {
  const a = p.address ?? {};
  return (
    <div className="stack">
      <div className="pair">
        <Field
          label={business ? 'Business name' : 'Client name'}
          maxLength={150}
          value={p.name}
          required
          onChange={(e) => change({ ...p, name: e.target.value })}
        />
        {(
          [
            ['company', 'Company', 150],
            ['email', 'Email', 254],
            ['phone', 'Phone', 40],
            ['taxRegistrationNumber', 'Tax registration number', 80],
          ] as const
        ).map(([k, label, max]) => (
          <Field
            key={k}
            label={label}
            type={k === 'email' ? 'email' : 'text'}
            value={p[k] ?? ''}
            maxLength={max}
            onChange={(e) => change({ ...p, [k]: e.target.value || (k === 'email' ? undefined : '') })}
          />
        ))}
        {business && (
          <Field
            label="Website"
            type="url"
            placeholder="https://"
            value={p.website ?? ''}
            maxLength={500}
            onChange={(e) => change({ ...p, website: e.target.value || undefined })}
          />
        )}
      </div>
      <div className="pair">
        {(
          [
            ['line1', 'Address', 120],
            ['line2', 'Address line 2', 120],
            ['city', 'City', 80],
            ['region', 'State or region', 80],
            ['postalCode', 'Postal code', 25],
            ['country', 'Country code', 2],
          ] as const
        ).map(([k, label, max]) => (
          <Field
            key={k}
            label={label}
            required={business && k === 'country'}
            placeholder={k === 'country' ? 'IN, GB, US…' : ''}
            pattern={k === 'country' ? '[A-Z]{2}' : undefined}
            maxLength={max}
            value={a[k] ?? ''}
            onChange={(e) =>
              change({
                ...p,
                address: {
                  ...a,
                  [k]: k === 'country' ? e.target.value.toUpperCase() || undefined : e.target.value,
                },
              })
            }
          />
        ))}
      </div>
      {business && (
        <AssetField
          purpose="logo"
          id={p.logoAssetId}
          change={(logoAssetId) => change({ ...p, logoAssetId })}
        />
      )}
    </div>
  );
}
export function businessParty(b: Business): Party {
  const { name, company, email, phone, address, taxRegistrationNumber, website, logoAssetId } = b;
  return {
    name,
    company,
    email,
    phone,
    address,
    taxRegistrationNumber,
    website,
    logoAssetId: logoAssetId ?? undefined,
  };
}
export function ClientPicker({ choose }: { choose: (p: Party, id: string) => void }) {
  const [search, set] = useState(''),
    [term, apply] = useState(''),
    [page, go] = useState(1),
    q = usePage<Client>('/clients?limit=5&page=' + page + '&search=' + encodeURIComponent(term));
  useEffect(() => {
    const timer = setTimeout(() => apply(search), 350);
    return () => clearTimeout(timer);
  }, [search]);
  return (
    <div className="stack">
      <Field
        label="Search saved clients"
        maxLength={80}
        value={search}
        onChange={(e) => {
          go(1);
          set(e.target.value);
        }}
      />
      <Status query={q} />
      <div className="row">
        {q.data?.data.map(({ id, archivedAt: _archived, ...party }) => (
          <Button key={id} variant="outline" onClick={() => choose(party, id)}>
            {party.name}
          </Button>
        ))}
      </div>
      {q.data && q.data.pagination.totalPages > 1 && <Pager data={q.data} go={go} />}
    </div>
  );
}
export function CurrencyField({ value, change }: { value: string; change: (value: string) => void }) {
  const [term, set] = useState(''),
    q = useData<Currency[]>('/currencies', { staleTime: Infinity });
  return (
    <div className="pair">
      <Field
        label="Search currencies"
        type="search"
        placeholder="Code, name or symbol"
        value={term}
        onChange={(e) => set(e.target.value)}
      />
      <Select
        label="Currency"
        value={value}
        onChange={(e) => {
          change(e.target.value);
          set('');
        }}
      >
        {q.data
          ?.filter(
            (c) =>
              value === c.code ||
              [c.name, c.code, c.symbol].join(' ').toLowerCase().includes(term.toLowerCase()),
          )
          .map((c) => (
            <option key={c.code} value={c.code}>
              {c.code} · {c.name} ({c.symbol})
            </option>
          ))}
      </Select>
      <Status query={q} />
    </div>
  );
}
