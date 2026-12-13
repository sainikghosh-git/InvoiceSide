import type { Draft, Party, Totals } from '@/lib/domain';
import { colors, formatMinorUnits, getCurrency, calculateInvoiceTotals } from '@/lib/domain';
import './document.css';
function Details({ party: p, label }: { party: Party; label: string }) {
  const a = p.address;
  return (
    <section>
      <strong>{label}</strong>
      {[
        p.name,
        p.company,
        a?.line1,
        a?.line2,
        [a?.city, a?.region, a?.postalCode].filter(Boolean).join(' '),
        a?.country,
        p.email,
        p.phone,
        p.taxRegistrationNumber,
        p.website,
      ].map((line, i) => (line ? <div key={i}>{line}</div> : null))}
    </section>
  );
}
export function Document({
  draft: d,
  number,
  totals,
  assets = {},
  precision,
}: {
  draft: Draft;
  number?: string | null;
  totals?: Totals;
  assets?: Record<string, string>;
  precision?: number;
}) {
  const style = d.customization,
    s = d.signature,
    t = totals ?? calculateInvoiceTotals(d),
    primary = style.primaryColor ?? colors[d.templateId];
  const money = (v: string) =>
    d.currency + ' ' + formatMinorUnits(v, precision ?? getCurrency(d.currency).minorUnits);
  const date = (v: string) =>
    style.dateFormat === 'long'
      ? new Intl.DateTimeFormat('en', { dateStyle: 'long', timeZone: 'UTC' }).format(
          new Date(v + 'T00:00:00Z'),
        )
      : v;
  const graphic = (id: string, alt: string) => (
    <>{assets[id] ? <img src={assets[id]} alt={alt} /> : <span>{alt} unavailable</span>}</>
  );
  return (
    <div className="paper-frame">
      <article
        className={'paper ' + (style.fontFamily === 'serif' || d.templateId === 'editorial' ? 'serif' : '')}
        style={
          {
            '--paper-primary': primary,
            '--paper-heading': style.headingColor ?? '#08090D',
            minHeight: style.pageSize === 'LETTER' ? '129.4cqw' : '141.4cqw',
          } as React.CSSProperties
        }
      >
        {d.businessSnapshot.logoAssetId && graphic(d.businessSnapshot.logoAssetId, 'Business logo')}
        <div className="paper-title">{d.title}</div>
        <div>{number || 'DRAFT'}</div>
        <div>Issued {date(d.issueDate)}</div>
        {d.dueDate && <div>Due {date(d.dueDate)}</div>}
        {d.purchaseOrder && <div>Reference {d.purchaseOrder}</div>}
        <Details party={d.businessSnapshot} label="From" />
        <Details party={d.clientSnapshot} label="Bill to" />
        <div className="paper-strip" style={{ background: style.tableHeaderColor ?? primary }}>
          Line items
        </div>
        {d.items.map((item, i) => (
          <div className="paper-item" key={i}>
            {item.name}
            {item.description && <div>{item.description}</div>}
            <div>
              {item.quantity} × {money(item.unitPriceMinor)} {money(t.amounts[i])}
            </div>
          </div>
        ))}
        <section>
          <strong>Totals</strong>
          <div>Subtotal {money(t.subtotalMinor)}</div>
          {d.discount && <div>Discount {money(t.discountAmountMinor)}</div>}
          {d.tax && (
            <div>
              {d.tax.name || 'Tax'} ({d.tax.percentage}%) {money(t.taxAmountMinor)}
            </div>
          )}
          <div className="paper-total">Total {money(t.totalMinor)}</div>
        </section>
        {[
          ['Notes', d.notes],
          ['Terms', d.terms],
          ['Payment instructions', d.paymentInstructions],
        ].map(([label, value]) =>
          value ? (
            <section key={label}>
              <strong>{label}</strong>
              {value}
            </section>
          ) : null,
        )}
        {s && (
          <section style={{ textAlign: style.signaturePosition ?? 'left' }}>
            {s.type === 'typed' ? (
              <span
                style={{
                  fontFamily: s.fontFamily === 'script' ? 'Caveat' : 'NotoItalic',
                  fontSize: s.fontSize / 5.95 + 'cqw',
                  color: s.color,
                }}
              >
                {s.text}
              </span>
            ) : (
              graphic(s.assetId, 'Signature')
            )}
          </section>
        )}
        <section>{style.footer}</section>
        {!d.removeBranding && (
          <div style={{ color: style.secondaryColor ?? '#414755', fontSize: '1.5cqw' }}>InvoiceSide</div>
        )}
      </article>
    </div>
  );
}
