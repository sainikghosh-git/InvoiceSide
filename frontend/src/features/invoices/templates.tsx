'use client';
import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useData, Status, useUpdate } from '@/components/dashboard/data';
import { sample } from '@/components/marketing/sample';
import type { Template, Invoice, Draft, Business } from '@/lib/domain';
import { api } from '@/lib/api';
import { Document } from './document';
import { Button } from '@/components/ui/button';
import { useAction } from '@/components/ui/fields';
export function Picker({
  templates,
  id,
  onPick,
}: {
  templates: Template[];
  id?: string;
  onPick: (id: Template['id']) => void;
}) {
  return (
    <div className="template-grid">
      {templates.map((t) => (
        <button
          key={t.id}
          type="button"
          disabled={!t.available}
          onClick={() => onPick(t.id)}
          aria-pressed={t.id === id}
        >
          <div aria-hidden="true" className="mb-4">
            <Document draft={{ ...sample, templateId: t.id }} number="INV-0001" />
          </div>
          <b>{t.name}</b>
          {!t.available && ' · Pro'}
        </button>
      ))}
    </div>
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
