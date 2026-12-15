'use client';
import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useData, Status, useUpdate } from '@/components/dashboard/data';
import { sample } from '@/components/marketing/sample';
import type { Template, Invoice, Draft, Business } from '@/lib/domain';
import { api } from '@/lib/api';
import { Document } from './document';
import { Button } from '@/components/ui/button';
import { Modal, useAction } from '@/components/ui/fields';
const gallerySample: Draft = {
  ...sample,
  businessSnapshot: {
    name: 'Studio North',
    address: {
      line1: '38 Mercer Street',
      city: 'New York',
      region: 'NY',
      postalCode: '10013',
      country: 'US',
    },
    email: 'hello@north.example',
  },
  clientSnapshot: {
    name: 'Fieldwork Design',
    address: { line1: '12 Pearl Street', city: 'Brooklyn', region: 'NY', postalCode: '11201', country: 'US' },
    email: 'accounts@fieldwork.example',
  },
  items: [
    {
      name: 'Brand identity',
      description: 'Wordmark and visual guidelines',
      quantity: '1',
      unitPriceMinor: '195000',
    },
    { name: 'Art direction', description: 'Campaign development', quantity: '6', unitPriceMinor: '12500' },
    { name: 'Packaging design', quantity: '2', unitPriceMinor: '45000' },
    { name: 'Production files', quantity: '1', unitPriceMinor: '24000' },
  ],
  tax: { name: 'Tax', percentage: '8' },
  discount: { type: 'percentage', value: '5' },
  paymentInstructions: 'Bank transfer · Use the invoice number as your reference.',
  notes: 'Thank you for your partnership.',
  customization: { dateFormat: 'long', signaturePosition: 'right' },
};
const pro = (id: Template['id']) => ['executive', 'creative', 'editorial'].includes(id);

export function Picker({
  templates,
  id,
  onPick,
}: {
  templates: Template[];
  id?: string;
  onPick: (id: Template['id']) => void;
}) {
  const [view, show] = useState<Template>();
  const [zoomed, zoom] = useState(false);
  const [pdf, setPdf] = useState(false);
  const preview = (t: Template) => (
    <Document concept={!pdf} draft={{ ...gallerySample, templateId: t.id }} number="INV-0042" />
  );
  return (
    <>
      <div className="row justify-between">
        <p className="hint">
          The new designs are for on-screen previews. Downloads still use the standard PDF layout.
        </p>
        <label className="row text-sm template-toggle">
          <input type="checkbox" checked={pdf} onChange={(e) => setPdf(e.target.checked)} />
          Show standard PDF layout
        </label>
      </div>
      <div className="template-grid">
        {templates.map((t) => (
          <div key={t.id} className="template-card" data-selected={id === t.id}>
            <button
              type="button"
              className="template-open"
              aria-label={'Preview ' + t.name}
              onClick={() => {
                zoom(false);
                show(t);
              }}
            >
              <div aria-hidden="true">{preview(t)}</div>
              <span>{pdf ? 'Preview PDF layout' : 'Full preview'}</span>
            </button>
            <div className="row justify-between">
              <b>{t.name}</b>
              <small className={pro(t.id) ? 'pro-plan' : ''}>{pro(t.id) ? 'Pro' : 'Free'}</small>
            </div>
            <Button
              variant={id === t.id ? 'default' : 'outline'}
              disabled={!t.available}
              aria-pressed={id === t.id}
              aria-label={'Use ' + t.name}
              onClick={() => onPick(t.id)}
            >
              {!t.available ? 'Pro only' : id === t.id ? 'Selected' : 'Use template'}
            </Button>
          </div>
        ))}
      </div>
      {view && (
        <Modal
          title={view.name + (pdf ? ' · PDF layout' : ' · Screen preview')}
          close={() => show(undefined)}
        >
          {!pdf && <p className="hint mb-4">Downloads still use the standard PDF layout.</p>}
          <Button size="small" variant="outline" className="mb-3" onClick={() => zoom(!zoomed)}>
            {zoomed ? 'Fit page width' : 'Enlarge'}
          </Button>
          <div
            key={view.id}
            className={'template-expanded' + (zoomed ? ' zoomed' : '')}
            tabIndex={0}
            role="region"
            aria-label="Scrollable template"
          >
            {preview(view)}
          </div>
        </Modal>
      )}
    </>
  );
}
export default function Templates() {
  const q = useData<Template[]>('/templates'),
    b = useData<Business | null>('/business'),
    router = useRouter(),
    a = useAction(),
    update = useUpdate(),
    [selected, pick] = useState<Draft['templateId']>(),
    key = useRef(''),
    [creating, hold] = useState(false);
  if (!q.data || b.isPending || b.error)
    return (
      <>
        <Status query={q} />
        <Status query={b} />
      </>
    );
  const templateId =
    selected ??
    q.data.find((t) => t.id === b.data?.defaultTemplateId && t.available)?.id ??
    q.data.find((t) => t.available)?.id;
  function create() {
    a.run(async () => {
      key.current ||= crypto.randomUUID();
      const now = new Date(),
        issueDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
      const inv = await api<Invoice>('/invoices', 'POST', { templateId, issueDate }, key.current);
      hold(true);
      await update('/dashboard', '/invoices');
      router.replace('/dashboard/invoices/' + inv.id + '/edit');
    });
  }
  return (
    <div className="stack">
      <div className="row justify-between">
        <div>
          <h2>Choose a template</h2>
          <p className="hint">Sample previews · Your saved business defaults will be applied.</p>
        </div>
        <Button disabled={!templateId || a.pending || creating} onClick={create}>
          {a.pending ? 'Creating…' : 'Create draft'}
        </Button>
      </div>
      {a.feedback}
      <Picker
        templates={q.data}
        id={templateId}
        onPick={(id) => {
          if (!a.pending) {
            key.current = '';
            pick(id);
          }
        }}
      />
    </div>
  );
}
