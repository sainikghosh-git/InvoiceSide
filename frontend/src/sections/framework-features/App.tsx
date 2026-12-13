'use client';
import { useState } from 'react';
import { sample } from '@/components/marketing/sample';
import { Document } from '@/features/invoices/document';
import { themes, calculateInvoiceTotals, displayMoney, type Draft } from '@/lib/domain';
import { ArrowUpRight, Check, FileText, SlidersHorizontal } from 'lucide-react';
import Link from 'next/link';
const modes = ['Template', 'Currency', 'Discount', 'Tax', 'Signature', 'Color', 'Font', 'Paper'];
export default function Features() {
  const [draft, set] = useState<Draft>(sample),
    [mode, pick] = useState(0),
    [view, show] = useState(0);
  const style = draft.customization,
    change = (patch: Partial<Draft>) => set({ ...draft, ...patch });
  const values = [
    themes,
    ['USD', 'INR', 'EUR'],
    ['0', '5', '10'],
    ['0', '10', '18'],
    ['Signed', 'Unsigned'],
    ['#0734DB', '#0F766E', '#7E22CE'],
    ['sans', 'serif'],
    ['A4', 'LETTER'],
  ];
  const selected = [
    draft.templateId,
    draft.currency,
    draft.discount?.value ?? '0',
    draft.tax?.percentage ?? '0',
    draft.signature ? 'Signed' : 'Unsigned',
    style.primaryColor ?? '#0734DB',
    style.fontFamily ?? 'sans',
    style.pageSize ?? 'A4',
  ];
  function select(v: string) {
    const actions: Partial<Draft>[] = [
      { templateId: v as Draft['templateId'] },
      { currency: v },
      { discount: v === '0' ? null : { type: 'percentage', value: v } },
      { tax: v === '0' ? null : { name: 'Tax', percentage: v } },
      { signature: v === 'Signed' ? sample.signature : null },
      { customization: { ...style, primaryColor: v } },
      { customization: { ...style, fontFamily: v as 'sans' | 'serif' } },
      { customization: { ...style, pageSize: v as 'A4' | 'LETTER' } },
    ];
    change(actions[mode]);
  }
  return (
    <section id="features" className="rail feature" data-reveal>
      <div className="copy">
        <h2>
          Make the invoice
          <br />
          yours.
        </h2>
        <p>
          Start with a template. Add your client and line items, then check the totals as you go. Try it here
          with a sample invoice.
        </p>
        <ul>
          {[
            'Choose a currency and set manual tax',
            'Add a discount before tax',
            'Type, draw or upload a signature',
            'Publish for an automatic number and PDF',
          ].map((x) => (
            <li key={x}>
              <Check />
              {x}
            </li>
          ))}
        </ul>
        <Link className="more" href="/signup">
          Create an invoice <ArrowUpRight />
        </Link>
      </div>
      <div className="demo">
        <div className="tabs">
          {modes.map((m, i) => (
            <button
              key={m}
              aria-pressed={mode === i}
              onClick={() => {
                pick(i);
                show(0);
              }}
            >
              {m}
            </button>
          ))}
        </div>
        <div className="editor-sample">
          <div className="row">
            {['Customize', 'Preview'].map((m, i) => (
              <button key={m} aria-pressed={view === i} onClick={() => show(i)}>
                {i ? <FileText /> : <SlidersHorizontal />}
                {m}
              </button>
            ))}
          </div>
          {view === 0 && (
            <div className="choices">
              {values[mode].map((v) => (
                <button onClick={() => select(v)} key={v} aria-pressed={selected[mode] === v}>
                  {v}
                  {[2, 3].includes(mode) ? '%' : ''}
                </button>
              ))}
            </div>
          )}
          <div className="example" key={mode + ':' + selected[mode]}>
            <div>
              <Document draft={draft} number="INV-0001" />
            </div>
            <aside>
              <small>Sample total</small>
              <b aria-live="polite">
                {displayMoney(calculateInvoiceTotals(draft).totalMinor, draft.currency)}
              </b>
              <p>Currency changes keep the same amounts. No exchange rates apply.</p>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}
