'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Check, ArrowRight, Plus } from 'lucide-react';
import { Document } from '@/features/invoices/document';
import { sample } from './sample';
import { themes, type PlanConfig, displayMoney } from '@/lib/domain';
import { publicApi } from '@/lib/api';
export function Showcase() {
  const [id, set] = useState(themes[0]);
  return (
    <section id="templates" className="rail gallery" data-reveal>
      <div>
        <small>[ SAMPLE INVOICE ]</small>
        <h2>Find your style.</h2>
        <p>Explore every color theme on the same invoice. Template access depends on your plan.</p>
        <div className="chooser">
          {themes.map((t) => (
            <button aria-pressed={id === t} key={t} onClick={() => set(t)}>
              <div aria-hidden="true">
                <Document draft={{ ...sample, templateId: t }} number="INV-0001" />
              </div>
              {t}
            </button>
          ))}
        </div>
      </div>
      <div key={id} className="selected">
        <Document draft={{ ...sample, templateId: id }} number="INV-0001" />
      </div>
    </section>
  );
}
export function Pricing() {
  const [plans, set] = useState<PlanConfig[]>(),
    [error, fail] = useState(false);
  function load() {
    fail(false);
    publicApi<{ plans: PlanConfig[] }>('/plans')
      .then((r) => set(r.plans))
      .catch(() => fail(true));
  }
  useEffect(load, []);
  return (
    <section className="rail prices" id="plans" data-reveal>
      <h2>Start free. Keep it simple.</h2>
      <div className="price-grid">
        {(plans ?? [null, null]).map((plan, i) => (
          <article key={i}>
            <h3>{plan?.name ?? (i ? 'InvoiceSide Pro' : 'Free Forever')}</h3>
            <strong>
              {plan
                ? displayMoney(String(plan.priceMinor), plan.currency)
                    .replace('USD', ' $')
                    .replace(/\.00$/, '')
                : i
                  ? '$6'
                  : '$0'}
            </strong>
            <p>{i ? 'Planned price. Billing interval pending.' : 'No credit card required.'}</p>
            <ul>
              {plan && (
                <>
                  <li>
                    <Check />
                    {plan.limits.monthlyPublishedInvoices < 0
                      ? 'No fixed publication cap, subject to fair use'
                      : plan.limits.monthlyPublishedInvoices + ' published invoices per UTC month'}
                  </li>
                  <li>
                    <Check />
                    {plan.limits.templates.join(', ')}
                  </li>
                  <li>
                    <Check />
                    {plan.limits.brandingRemovable ? 'Optional PDF branding' : 'InvoiceSide branding'}
                  </li>
                </>
              )}
              <li>
                <Check />
                Drafts, signatures and PDF downloads
              </li>
              <li>
                <Check />
                Currencies, discounts and manual tax
              </li>
              <li>
                <Check />
                Archive and 30-day recovery
              </li>
            </ul>
            <Link className={'cta ' + (i ? 'acid' : 'blue')} href={i ? '/contact' : '/signup'}>
              {i ? 'Ask about Pro' : 'Get started free'} <ArrowRight />
            </Link>
            {i === 1 && <small>Checkout is unavailable.</small>}
          </article>
        ))}
      </div>
      {error && (
        <p role="status">
          Live limits unavailable.{' '}
          <button className="textlink" onClick={load}>
            Retry
          </button>
        </p>
      )}
    </section>
  );
}
const questions = [
  [
    'When does an invoice count toward my limit?',
    'Only the first publication counts. Saving drafts, restoring invoices and downloading another copy don’t use your allowance. Deleting a published invoice won’t refund it.',
  ],
  [
    'Can I change a published invoice?',
    'Published details stay fixed. Duplicate the invoice, edit the new draft and publish it under its own number.',
  ],
  [
    'Can I invoice in another currency?',
    'Yes. Pick one supported currency per draft. Changing the currency keeps the numbers unchanged and does not convert exchange rates.',
  ],
  [
    'Does InvoiceSide send the invoice?',
    'Download the published PDF and send it yourself. Publishing assigns a number and locks the document.',
  ],
  [
    'What does a signature do?',
    'You can insert your own visual signature. It does not certify an identity or collect a client signature.',
  ],
  [
    'What happens in trash?',
    'You have 30 days to restore a document. Expired drafts are scheduled for cleanup. Finalized records remain subject to retention holds.',
  ],
];
export function FAQ() {
  return (
    <section className="rail faq" id="faq" data-reveal>
      <h2>
        Questions,
        <br />
        answered.
      </h2>
      <div>
        {questions.map(([q, a]) => (
          <details key={q}>
            <summary>
              {q}
              <Plus />
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
export function Final() {
  return (
    <section className="final">
      <div className="rail">
        <h2>Ready for your first invoice?</h2>
        <Link className="cta acid" href="/signup">
          Get started free <ArrowRight />
        </Link>
      </div>
    </section>
  );
}
