import type { Draft } from '@/lib/domain';
export const sample: Draft = {
  title: 'Invoice',
  currency: 'USD',
  issueDate: '2026-12-01',
  dueDate: '2026-12-15',
  templateId: 'classic',
  businessSnapshot: { name: 'Studio North', address: { country: 'IN' } },
  clientSnapshot: { name: 'Fieldwork Design' },
  clientId: null,
  items: [
    { name: 'Brand identity', quantity: '1', unitPriceMinor: '95000' },
    { name: 'Art direction', quantity: '3', unitPriceMinor: '10000' },
  ],
  discount: null,
  tax: null,
  notes: 'Thank you for working with us.',
  terms: '',
  paymentInstructions: '',
  customization: {},
  signature: { type: 'typed', text: 'Alex Lee', color: '#0734DB', fontFamily: 'script', fontSize: 26 },
  removeBranding: false,
};
