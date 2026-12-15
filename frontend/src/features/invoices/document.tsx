import type { Draft, Party, Totals } from '@/lib/domain';
import { colors, formatMinorUnits, getCurrency, calculateInvoiceTotals } from '@/lib/domain';
import './document.css';
function Details({ party: p, label }: { party: Party; label: string }) {
  const a = p.address;
  return (
    <section className={label === 'From' ? 'paper-sender' : 'paper-recipient'}>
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
  concept = false,
  assets = {},
  precision,
}: {
  concept?: boolean;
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
  const inkOn = (color: string) => {
    const [r, g, b] = [1, 3, 5]
      .map((start) => parseInt(color.slice(start, start + 2), 16) / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? '#000' : '#fff';
  };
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
        data-concept={concept ? d.templateId : undefined}
        className={'paper ' + (style.fontFamily === 'serif' || d.templateId === 'editorial' ? 'serif' : '')}
        style={
          {
            '--paper-primary': primary,
            ...(concept && {
              '--strip': style.tableHeaderColor ?? primary,
              '--on-primary': inkOn(primary),
              '--on-strip': inkOn(style.tableHeaderColor ?? primary),
            }),
            '--paper-heading': style.headingColor ?? '#08090D',
            minHeight: style.pageSize === 'LETTER' ? '129.4cqw' : '141.4cqw',
          } as React.CSSProperties
        }
      >
        {d.businessSnapshot.logoAssetId && (
          <div className="paper-logo">{graphic(d.businessSnapshot.logoAssetId, 'Business logo')}</div>
        )}
        <div className="paper-head">
          <div className="paper-title">{d.title}</div>
          <div className="paper-id">{number || 'DRAFT'}</div>
          <div className="paper-dates">
            <div>
              <span>Issued</span> {date(d.issueDate)}
            </div>
            {d.dueDate && (
              <div>
                <span>Due</span> {date(d.dueDate)}
              </div>
            )}
            {d.purchaseOrder && (
              <div>
                <span>Reference</span> {d.purchaseOrder}
              </div>
            )}
          </div>
        </div>
        <div className="paper-parties">
          <Details party={d.businessSnapshot} label="From" />
          <Details party={d.clientSnapshot} label="Bill to" />
        </div>
        <div className="paper-lines">
          <div className="paper-strip" style={{ background: style.tableHeaderColor ?? primary }}>
            {concept ? (
              <>
                <span>Description</span>
                <span>Qty</span>
                <span>Unit price</span>
                <span>Amount</span>
              </>
            ) : (
              'Line items'
            )}
          </div>
          {d.items.map((item, i) => (
            <div className="paper-item" key={i}>
              <div>
                {item.name}
                {item.description && <div>{item.description}</div>}
              </div>
              {concept ? (
                <>
                  <span>{item.quantity}</span>
                  <span>{money(item.unitPriceMinor)}</span>
                  <span>{money(t.amounts[i])}</span>
                </>
              ) : (
                <div>
                  {item.quantity} × {money(item.unitPriceMinor)} {money(t.amounts[i])}
                </div>
              )}
            </div>
          ))}
        </div>
        <section className="paper-summary">
          <strong>Totals</strong>
          <div>
            <span>Subtotal</span> {money(t.subtotalMinor)}
          </div>
          {d.discount && (
            <div>
              <span>Discount</span> {concept && '−'}
              {money(t.discountAmountMinor)}
            </div>
          )}
          {d.tax && (
            <div>
              <span>
                {d.tax.name || 'Tax'} ({d.tax.percentage}%)
              </span>{' '}
              {money(t.taxAmountMinor)}
            </div>
          )}
          <div className="paper-total">
            <span>Total</span> {money(t.totalMinor)}
          </div>
        </section>
        <div className="paper-terms">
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
        </div>
        {s && (
          <section className="paper-sign" style={{ textAlign: style.signaturePosition ?? 'left' }}>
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
        <div className="paper-end">
          <section>{style.footer}</section>
          {!d.removeBranding && (
            <div style={{ color: style.secondaryColor ?? '#414755', fontSize: '1.5cqw' }}>InvoiceSide</div>
          )}
        </div>
      </article>
    </div>
  );
}
