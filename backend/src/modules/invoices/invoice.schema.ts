import { z } from 'zod';
import { isValidCurrency } from '@invoiceside/shared/constants';
import { calculateInvoiceTotals, decimalAmountPattern, minorAmountPattern } from '../../utils/money.js';
import { objectId } from '../../middleware/validate.js';

const text = (length: number) => z.string().trim().max(length);
export const currencyCode = z.string().trim().toUpperCase().refine(isValidCurrency, 'Unsupported currency');
export const templateIds = ['classic', 'modern', 'minimal', 'executive', 'creative', 'editorial'] as const;
export const templateId = z.enum(templateIds);
export const dateOnly = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(value => {
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}, 'Invalid calendar date');
export const address = z.strictObject({
  line1: text(120).optional(),
  line2: text(120).optional(),
  city: text(80).optional(),
  region: text(80).optional(),
  postalCode: text(25).optional(),
  country: z.string().trim().toUpperCase().regex(/^[A-Z]{2}$/).optional(),
});
export const party = z.strictObject({
  name: text(150),
  company: text(150).optional(),
  email: z.string().trim().max(254).email().optional(),
  phone: text(40).optional(),
  address: address.optional(),
  taxRegistrationNumber: text(80).optional(),
});
const color = z.string().regex(/^#[0-9a-f]{6}$/i);
const decimal = z.string().regex(decimalAmountPattern);
const minor = z.string().regex(minorAmountPattern);
export const customization = z.strictObject({
  fontFamily: z.enum(['sans', 'serif']).optional(),
  primaryColor: color.optional(),
  secondaryColor: color.optional(),
  headingColor: color.optional(),
  tableHeaderColor: color.optional(),
  pageSize: z.enum(['A4', 'LETTER']).optional(),
  dateFormat: z.enum(['iso', 'long']).optional(),
  signaturePosition: z.enum(['left', 'right']).optional(),
  footer: text(500).optional(),
});
export const signature = z.discriminatedUnion('type', [
  z.strictObject({
    type: z.literal('typed'),
    text: z.string().trim().min(1).max(120),
    fontFamily: z.enum(['italic', 'script']).default('italic'),
    fontSize: z.number().int().min(10).max(36).default(18),
    color: color.default('#08090D'),
  }),
  z.strictObject({ type: z.enum(['drawn', 'uploaded']), assetId: objectId }),
]);
const item = z.strictObject({
  name: text(150),
  description: text(500).optional(),
  quantity: decimal.refine(value => /[1-9]/.test(value), 'Quantity must be positive'),
  unitPriceMinor: minor,
});
export const tax = z.strictObject({
  name: text(50),
  percentage: decimal.refine(value => Number(value) <= 100, 'Percentage cannot exceed 100'),
});
const discount = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('percentage'), value: tax.shape.percentage }),
  z.strictObject({ type: z.literal('fixed'), value: minor }),
]);

const draftFields = z.strictObject({
  title: text(120),
  currency: currencyCode,
  issueDate: dateOnly,
  dueDate: dateOnly.nullable(),
  purchaseOrder: text(120).optional(),
  templateId: templateId,
  businessSnapshot: party.extend({
    website: z.string().trim().max(500).url().refine(value => /^https?:/i.test(value)).optional(),
    logoAssetId: objectId.optional(),
  }),
  clientSnapshot: party,
  clientId: objectId.nullable(),
  items: z.array(item).max(100),
  discount: discount.nullable(),
  tax: tax.nullable(),
  notes: text(2000),
  terms: text(2000),
  paymentInstructions: text(2000),
  customization: customization,
  signature: signature.nullable(),
  removeBranding: z.boolean(),
});
export const editableDraft = draftFields.extend({
  title: draftFields.shape.title.default('Invoice'),
  currency: currencyCode.default('USD'),
  issueDate: dateOnly.default(() => new Date().toISOString().slice(0, 10)),
  dueDate: dateOnly.nullable().default(null),
  templateId: templateId.default('classic'),
  businessSnapshot: draftFields.shape.businessSnapshot.default({ name: '' }),
  clientSnapshot: party.default({ name: '' }),
  clientId: objectId.nullable().default(null),
  items: draftFields.shape.items.default([]),
  discount: draftFields.shape.discount.default(null),
  tax: draftFields.shape.tax.default(null),
  notes: draftFields.shape.notes.default(''),
  terms: draftFields.shape.terms.default(''),
  paymentInstructions: draftFields.shape.paymentInstructions.default(''),
  customization: customization.default({}),
  signature: signature.nullable().default(null),
  removeBranding: z.boolean().default(false),
});
export type Draft = z.infer<typeof editableDraft>;

export const draftUpdate = draftFields.partial().extend({ version: z.number().int().min(1).max(1_000_000_000) });
export const publishRequest = z.strictObject({ version: z.number().int().min(1).max(1_000_000_000).optional() }).optional();
export const invoiceId = z.strictObject({ id: objectId });
export const idempotencyKey = z.string().regex(/^[A-Za-z0-9._:-]{1,128}$/);
export const permanentDelete = z.strictObject({ confirm: z.literal(true) });
export const invoiceStatus = z.enum(['draft', 'published', 'archived']);
export const listing = z.strictObject({
  page: z.coerce.number().int().min(1).max(1000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  status: invoiceStatus.optional(),
  currency: currencyCode.optional(),
  search: text(80).optional(),
  from: dateOnly.optional(),
  to: dateOnly.optional(),
  sort: z.enum(['newest', 'oldest', 'amount']).default('newest'),
}).refine(query => query.sort !== 'amount' || query.currency !== undefined, {
  path: ['currency'], message: 'Currency is required when sorting by amount',
}).refine(query => !query.from || !query.to || query.from <= query.to, {
  path: ['to'], message: 'End date must follow start date',
});
export type InvoiceListQuery = z.infer<typeof listing>;

export function draftTotals(draft: Draft) {
  if (draft.dueDate && draft.dueDate < draft.issueDate) {
    throw new RangeError('Due date cannot precede issue date');
  }
  return calculateInvoiceTotals(draft);
}
