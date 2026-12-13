'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Status, useData, useUpdate } from '@/components/dashboard/data';
import { Button } from '@/components/ui/button';
import { Area, Field, useAction } from '@/components/ui/fields';
import { api, message } from '@/lib/api';
import type { Invoice, Business, Template, PlanConfig } from '@/lib/domain';
import { SignatureEditor } from '@/features/signatures/signature';
import { Preview } from './preview';
import { StyleControls } from './style';
import { CurrencyField, PartyFields, businessParty, ClientPicker } from './party';
import { Items } from './items';
import { useDraft } from './save';
import { prepare } from './money';
import { Actions } from './actions';
export default function InvoicePage({ id, edit = false }: { id: string; edit?: boolean }) {
  const q = useData<Invoice>('/invoices/' + id, { staleTime: 0 }),
    item = q.data;
  if (!item || q.error) return <Status query={q} />;
  if (edit && item.status === 'draft') return <Editor key={id} initial={item} />;
  return (
    <div className="stack">
      <div className="panel stack">
        <h2>
          {item.invoiceNumber || item.document.title} · {item.status}
        </h2>
        <Actions item={item} detail />
      </div>
      <div className="max-w-3xl w-full mx-auto">
        <Preview
          draft={item.document}
          totals={item.totals}
          number={item.invoiceNumber}
          precision={item.currencyMinorUnits}
        />
      </div>
    </div>
  );
}
function Editor({ initial }: { initial: Invoice }) {
  const { form: d, change, flush, state, error, dirty, conflict, last } = useDraft(initial);
  const templates = useData<Template[]>('/templates'),
    plan = useData<PlanConfig>('/users/me/plan-limits'),
    business = useData<Business | null>('/business');
  const [preview, show] = useState(false),
    action = useAction(),
    router = useRouter(),
    update = useUpdate();
  let live,
    invalid = '';
  try {
    live = prepare(d);
  } catch (e) {
    invalid = message(e);
  }
  const ready =
    !!live &&
    !conflict &&
    !!templates.data?.some((t) => t.id === d.templateId && t.available) &&
    (!d.removeBranding || plan.data?.limits.brandingRemovable);
  function publish() {
    if (!ready || !confirm('Publish and lock this invoice? This uses one publication.')) return;
    action.run(async () => {
      const saved = await flush();
      const item = await api<Invoice>(
        '/invoices/' + saved.id + '/publish',
        'POST',
        { version: saved.version },
        'publish-' + saved.id,
      );
      await update('/invoices', '/dashboard', '/billing');
      router.replace('/dashboard/invoices/' + item.id);
    });
  }
  return (
    <div className="stack" data-unsaved={dirty}>
      <div className="edit-bar row">
        <Link href="/dashboard/drafts" className="textlink">
          Drafts
        </Link>
        <span role="status" className="hint">
          {state}
        </span>
        <div className="tabs-only row">
          <Button size="small" variant="outline" onClick={() => show(!preview)}>
            {preview ? 'Edit' : 'Preview'}
          </Button>
        </div>
        <div className="row ml-auto">
          <Button
            variant="outline"
            disabled={!dirty || action.pending || conflict}
            onClick={() => flush().catch(() => {})}
          >
            Save
          </Button>
          <Button disabled={!ready || action.pending} onClick={publish}>
            {action.pending ? 'Publishing…' : 'Publish'}
          </Button>
        </div>
        {(invalid || error) && (
          <p className="fail w-full" role="alert">
            {invalid || error}
          </p>
        )}
        {conflict && <Button onClick={() => location.reload()}>Reload saved version</Button>}
        {action.feedback}
      </div>
      <div className="split">
        <fieldset disabled={action.pending} className={'stack ' + (preview ? 'hidden-mobile' : '')}>
          <section className="panel stack">
            <h2>Invoice details</h2>
            <p className="hint">Your number will be assigned on publication.</p>
            <div className="pair">
              <Field
                label="Invoice title"
                maxLength={120}
                value={d.title}
                onChange={(e) => change({ title: e.target.value })}
              />
              <Field
                label="PO / reference"
                maxLength={120}
                value={d.purchaseOrder ?? ''}
                onChange={(e) => change({ purchaseOrder: e.target.value })}
              />
              <Field
                type="date"
                label="Issue date"
                value={d.issueDate}
                onChange={(e) => change({ issueDate: e.target.value })}
              />
              <Field
                type="date"
                label="Due date"
                min={d.issueDate}
                value={d.dueDate ?? ''}
                onChange={(e) => change({ dueDate: e.target.value || null })}
              />
            </div>
            <CurrencyField
              value={d.currency}
              change={(currency) => {
                if (
                  !d.items.length ||
                  confirm('Amounts stay unchanged. No exchange conversion will occur. Continue?')
                )
                  change({ currency });
              }}
            />
          </section>
          <details open className="panel">
            <summary>From · Your business</summary>
            {business.data && (
              <Button
                className="mb-4"
                variant="outline"
                onClick={() => change({ businessSnapshot: businessParty(business.data!) })}
              >
                Load saved business
              </Button>
            )}
            <PartyFields
              business
              party={d.businessSnapshot}
              change={(businessSnapshot) => change({ businessSnapshot })}
            />
          </details>
          <details open className="panel">
            <summary>Bill to · Client</summary>
            <ClientPicker choose={(clientSnapshot, clientId) => change({ clientSnapshot, clientId })} />
            <PartyFields
              party={d.clientSnapshot}
              change={(clientSnapshot) => change({ clientSnapshot, clientId: null })}
            />
          </details>
          <section className="panel stack">
            <h2>Line items</h2>
            <Items d={d} totals={live?.totals} change={change} />
          </section>
          <details className="panel">
            <summary>Template and style · Sample layouts</summary>
            <Status query={templates} />
            <Status query={plan} />
            {templates.data && plan.data && (
              <StyleControls draft={d} templates={templates.data} plan={plan.data} change={change} />
            )}
          </details>
          <details className="panel">
            <summary>Signature</summary>
            <SignatureEditor value={d.signature} change={(signature) => change({ signature })} />
          </details>
          <details className="panel">
            <summary>Notes and payment</summary>
            <div className="stack">
              {(
                [
                  ['notes', 'Notes'],
                  ['terms', 'Terms'],
                  ['paymentInstructions', 'Payment instructions'],
                ] as const
              ).map(([k, label]) => (
                <Area
                  key={k}
                  label={label}
                  maxLength={2000}
                  value={d[k]}
                  onChange={(e) => change({ [k]: e.target.value })}
                />
              ))}
            </div>
          </details>
        </fieldset>
        <div className={'sticky-preview ' + (preview ? '' : 'hidden-mobile')}>
          {live ? (
            <Preview
              draft={dirty ? live.document : last.document}
              totals={dirty ? live.totals : last.totals}
            />
          ) : (
            <p className="fail">{invalid}</p>
          )}
        </div>
      </div>
    </div>
  );
}
