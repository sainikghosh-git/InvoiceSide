import { type Draft, calculateInvoiceTotals, formatMinorUnits, toMinor, getCurrency } from '@/lib/domain';
import { z } from 'zod';
export type Editing = Omit<Draft, 'items'> & {
  items: (Omit<Draft['items'][number], 'unitPriceMinor'> & { price: string })[];
};
export function edit(d: Draft): Editing {
  const major = (amount: string) => formatMinorUnits(amount, getCurrency(d.currency).minorUnits);
  return {
    ...d,
    items: d.items.map(({ unitPriceMinor, ...rest }) => ({ ...rest, price: major(unitPriceMinor) })),
    discount: d.discount?.type === 'fixed' ? { ...d.discount, value: major(d.discount.value) } : d.discount,
  };
}
export function prepare(e: Editing) {
  const minor = (v: string) => toMinor(v.replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, ''), e.currency);
  if (
    !z.iso.date().safeParse(e.issueDate).success ||
    (e.dueDate && (!z.iso.date().safeParse(e.dueDate).success || e.dueDate < e.issueDate))
  )
    throw Error('Check the issue date and due date.');
  for (const p of [e.businessSnapshot, e.clientSnapshot]) {
    if (p.email && !z.email().safeParse(p.email).success) throw Error('Check the email address.');
    if (p.address?.country && !/^[A-Z]{2}$/.test(p.address.country))
      throw Error('Use a two-letter country code.');
  }
  if (
    e.businessSnapshot.website &&
    !z.url({ protocol: /^https?$/ }).safeParse(e.businessSnapshot.website).success
  )
    throw Error('Enter a full website URL with https:// or http://.');
  if (e.signature?.type === 'typed' && !e.signature.text.trim())
    throw Error('Enter a signature or remove it.');
  const document: Draft = {
    ...e,
    items: e.items.map(({ price, ...rest }) => ({ ...rest, unitPriceMinor: minor(price) })),
    discount: e.discount?.type === 'fixed' ? { ...e.discount, value: minor(e.discount.value) } : e.discount,
  };
  return { document, totals: calculateInvoiceTotals(document) };
}
