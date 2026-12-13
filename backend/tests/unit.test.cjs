const { test } = require('node:test');
const assert = require('node:assert/strict');
const { calculateInvoiceTotals, calculateLineAmount, formatMinorUnits } = require('../dist/utils/money.js');
const { draftUpdate, editableDraft } = require('../dist/modules/invoices/invoice.schema.js');
const { getCurrency, parseCurrencyAmount, CURRENCIES } = require('@invoiceside/shared/constants');
const { registerSchema } = require('../dist/modules/users/user.schema.js');

test('fractional quantity rounds only at the minor-unit boundary', () => {
  assert.equal(calculateLineAmount('1.25', '199'), '249');
  assert.equal(calculateLineAmount('0.5', '1'), '1');
  assert.equal(calculateLineAmount('2', '50000'), '100000');
  assert.equal(calculateLineAmount('999999999999999', '999999999999999'), '999999999999998000000000000001');
});

test('discount applies before tax with half-up rounding and consistent totals', () => {
  const items = [{ quantity: '1', unitPriceMinor: '101' }];
  assert.deepEqual(calculateInvoiceTotals({
    items, discount: { type: 'percentage', value: '12.5' }, tax: { name: 'GST', percentage: '7.5' },
  }), {
    amounts: ['101'], subtotalMinor: '101', discountAmountMinor: '13',
    taxableAmountMinor: '88', taxAmountMinor: '7', totalMinor: '95',
  });
  assert.equal(calculateInvoiceTotals({ items, discount: { type: 'fixed', value: '101' } }).totalMinor, '0');
  assert.equal(calculateInvoiceTotals({ items, tax: { name: 'Zero', percentage: '0' } }).totalMinor, '101');
});

test('money rejects invalid quantities, amounts, discounts and percentages', () => {
  for (const qty of ['0', '1.0000001', '-1', 'Infinity', '1e3']) {
    assert.throws(() => calculateLineAmount(qty, '1'), RangeError);
  }
  assert.throws(() => calculateLineAmount('1', '-1'), RangeError);
  assert.throws(() => calculateInvoiceTotals({
    items: [{ quantity: '1', unitPriceMinor: '1' }], discount: { type: 'fixed', value: '2' },
  }), RangeError);
  assert.throws(() => calculateInvoiceTotals({ items: [], tax: { name: 'Tax', percentage: '101' } }), RangeError);
});

test('ISO currency minor units round-trip without coercion', () => {
  assert.equal(CURRENCIES.length, 165);
  for (const [code, exponent, major, minor] of [
    ['JPY', 0, '500', '500'], ['USD', 2, '55.01', '5501'], ['KWD', 3, '1.025', '1025'], ['CLF', 4, '0.0001', '1'],
  ]) {
    assert.equal(getCurrency(code).minorUnits, exponent);
    assert.equal(parseCurrencyAmount(major, code), minor);
    assert.equal(formatMinorUnits(minor, exponent), major);
  }
  assert.throws(() => parseCurrencyAmount('4.1', 'JPY'));
  assert.throws(() => getCurrency('ZZZ'));
});

test('autosave preserves omitted fields and input schema rejects client totals', () => {
  assert.deepEqual(draftUpdate.parse({ version: 1, notes: '' }), { version: 1, notes: '' });
  assert.equal(editableDraft.safeParse({ currency: 'USD', totalMinor: '1' }).success, false);
  assert.equal(editableDraft.safeParse({ issueDate: '2026-02-30' }).success, false);
});

test('signup normalizes email and checks confirmation and UTF-8 password bytes', () => {
  const body = { fullName: '  Sample  ', email: '  SAMPLE@example.test ', password: 'sample-password', confirmPassword: 'sample-password', acceptTerms: true };
  assert.equal(registerSchema.parse(body).email, 'sample@example.test');
  assert.equal(registerSchema.safeParse({ ...body, confirmPassword: 'different password' }).success, false);
  assert.equal(registerSchema.safeParse({ ...body, password: '☃'.repeat(25), confirmPassword: '☃'.repeat(25) }).success, false);
});

test('production Atlas role guard rejects privileged and cross-database users', () => {
  const { hasOverbroadDatabaseRole } = require('../dist/config/databaseRole.js');
  assert.equal(hasOverbroadDatabaseRole([{ role: 'readWrite', db: 'invoiceside' }], 'invoiceside'), false);
  assert.equal(hasOverbroadDatabaseRole([{ role: 'readWriteAnyDatabase', db: 'admin' }], 'invoiceside'), true);
  assert.equal(hasOverbroadDatabaseRole([{ role: 'readWrite', db: 'other' }], 'invoiceside'), true);
  assert.equal(hasOverbroadDatabaseRole([{ role: 'dbOwner', db: 'invoiceside' }], 'invoiceside'), true);
});
