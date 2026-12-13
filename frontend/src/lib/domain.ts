import type { Draft } from '../../../backend/src/modules/invoices/invoice.schema';
import type { PlanConfig } from '../../../backend/src/config/plans';
import { calculateInvoiceTotals, formatMinorUnits } from '../../../backend/src/utils/money';
import { getCurrency, parseCurrencyAmount } from '@invoiceside/shared/constants';
export { calculateInvoiceTotals, formatMinorUnits, getCurrency };
export type { Draft, PlanConfig };
export type Party = Draft['businessSnapshot'];
export type Signature = NonNullable<Draft['signature']>;
export type Business = Omit<Party, 'logoAssetId'> & {
  logoAssetId?: string | null;
  defaultTemplateId?: Draft['templateId'];
  defaultCurrency?: string;
  defaultTax?: Draft['tax'];
  defaultNotes?: string;
  paymentInstructions?: string;
};
export type Client = Draft['clientSnapshot'] & { id: string; archivedAt: string | null };
export type User = {
  _id: string;
  email: string;
  fullName: string;
  plan: 'free' | 'pro';
  preferences: { locale: string; timezone: string; theme: 'light' | 'dark' | 'system' };
};
export type Usage = { period: string; published: number; limit: number | null };
export type Totals = ReturnType<typeof calculateInvoiceTotals>;
export type Status = 'draft' | 'published' | 'archived';
export type Invoice = {
  id: string;
  isDeleted: boolean;
  status: Status;
  version: number;
  document: Draft;
  totals: Totals;
  invoiceNumber: string | null;
  currency: string;
  currencyMinorUnits: number;
  createdAt: string;
  deletedAt: string | null;
  purgeAt: string | null;
  previousStatus: Status | null;
};
export type Template = { id: Draft['templateId']; name: string; available: boolean };
export const colors: Record<Draft['templateId'], string> = {
  classic: '#0734DB',
  modern: '#1260F8',
  minimal: '#27272A',
  executive: '#060D3D',
  creative: '#7E22CE',
  editorial: '#0F766E',
};
export const themes = Object.keys(colors) as Draft['templateId'][];
export function toMinor(value: string, code: string) {
  const integer = parseCurrencyAmount(value, code);
  if (integer.length > 15) throw new Error('Use up to 15 minor-unit digits.');
  return integer;
}
export function displayMoney(amount: string, code: string, locale = 'en-US') {
  const digits = getCurrency(code).minorUnits;
  const raw = formatMinorUnits(amount, digits);
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: code,
      currencyDisplay: 'code',
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }).format(raw as unknown as number);
  } catch {
    return code + ' ' + raw;
  }
}
