import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sample } from '@/components/marketing/sample';
import { edit, prepare } from '@/features/invoices/money';
import { displayMoney } from '@/lib/domain';
for (const [currency, price, minor] of [
  ['JPY', '12', '12'],
  ['USD', '12.30', '1230'],
  ['BHD', '12.345', '12345'],
  ['CLF', '12.3456', '123456'],
]) {
  test('round-trip ' + currency, () => {
    const form = edit({ ...sample, currency });
    form.items = [{ price, name: 'Service', quantity: '0.5' }];
    const invoice = prepare(form);
    assert.equal(invoice.document.items[0].unitPriceMinor, minor);
    assert.deepEqual(edit(invoice.document), form);
  });
}
test('fractional quantities and half-up tax after discount', () => {
  const form = edit(sample);
  form.items = [{ name: 'Work', quantity: '2.5', price: '120.50' }];
  form.discount = { type: 'percentage', value: '10' };
  form.tax = { name: 'GST', percentage: '18' };
  assert.equal(prepare(form).totals.totalMinor, '31992');
  form.discount = { type: 'fixed', value: '1.25' };
  assert.equal(prepare(form).totals.totalMinor, '35400');
  form.discount.value = '401';
  assert.throws(() => prepare(form));
});
test('invalid precision, negative values and oversized amounts fail', () => {
  for (const price of ['1.004', '-1', '1e5', '99999999999999.00', 'NaN']) {
    const form = edit(sample);
    form.items[0].price = price;
    assert.throws(() => prepare(form));
  }
});
test('large numbers preserve exact cents', () =>
  assert.match(displayMoney('900719925474099312', 'USD'), /9,007,199,254,740,993\.12/));
