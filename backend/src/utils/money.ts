const decimalPattern = /^\d{1,15}(?:\.\d{1,6})?$/;
const minorPattern = /^\d{1,15}$/;
export const decimalAmountPattern = decimalPattern;
export const minorAmountPattern = minorPattern;

function decimalRatio(value: string): [numerator: bigint, denominator: bigint] {
  if (!decimalPattern.test(value)) throw new RangeError('Invalid decimal amount');
  const [whole, fractional = ''] = value.split('.');
  return [BigInt(whole + fractional), 10n ** BigInt(fractional.length)];
}

function minorAmount(value: string): bigint {
  if (!minorPattern.test(value)) throw new RangeError('Invalid minor-unit amount');
  return BigInt(value);
}

function roundHalfUp(numerator: bigint, denominator: bigint): bigint {
  return (2n * numerator + denominator) / (2n * denominator);
}

export function calculateLineAmount(quantity: string, unitPriceMinor: string): string {
  const [numerator, denominator] = decimalRatio(quantity);
  if (numerator === 0n) throw new RangeError('Quantity must be positive');
  return roundHalfUp(numerator * minorAmount(unitPriceMinor), denominator).toString();
}

function percentageOf(amount: bigint, percentage: string): bigint {
  const [numerator, denominator] = decimalRatio(percentage);
  if (numerator > 100n * denominator) throw new RangeError('Percentage cannot exceed 100');
  return roundHalfUp(amount * numerator, 100n * denominator);
}

export interface LineItemInput {
  quantity: string;
  unitPriceMinor: string;
}

export interface InvoiceCalculationInput {
  items: readonly LineItemInput[];
  discount?: { type: 'percentage' | 'fixed'; value: string } | null;
  tax?: { name: string; percentage: string } | null;
}

export function calculateInvoiceTotals({ items, discount, tax }: InvoiceCalculationInput) {
  const amounts = items.map(item => calculateLineAmount(item.quantity, item.unitPriceMinor));
  const subtotal = amounts.reduce((sum, amount) => sum + BigInt(amount), 0n);
  const discountAmount = !discount ? 0n : discount.type === 'percentage'
    ? percentageOf(subtotal, discount.value)
    : minorAmount(discount.value);
  if (discountAmount > subtotal) throw new RangeError('Discount cannot exceed subtotal');

  const taxableAmount = subtotal - discountAmount;
  const taxAmount = tax ? percentageOf(taxableAmount, tax.percentage) : 0n;
  return {
    amounts,
    subtotalMinor: subtotal.toString(),
    discountAmountMinor: discountAmount.toString(),
    taxableAmountMinor: taxableAmount.toString(),
    taxAmountMinor: taxAmount.toString(),
    totalMinor: (taxableAmount + taxAmount).toString(),
  };
}

export function formatMinorUnits(amountMinor: string, minorUnits: number): string {
  if (minorUnits === 0) return amountMinor;
  const padded = amountMinor.padStart(minorUnits + 1, '0');
  return `${padded.slice(0, -minorUnits)}.${padded.slice(-minorUnits)}`;
}
