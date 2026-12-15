import { test, expect } from './fixture';
import { randomUUID } from 'node:crypto';
test('verified account to PDF, archive and restore', async ({ page, request, localApi }) => {
  const email = randomUUID() + '@example.test',
    password = 'Test-only-' + randomUUID();
  const button = (name: string) => page.getByRole('button', { name, exact: true }),
    field = (label: string) => page.getByLabel(label, { exact: true }),
    link = (name: string) => page.getByRole('link', { name, exact: true }).first();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.name));
  await page.goto('/signup');
  await field('Full name').fill('Test Studio');
  await field('Email').fill(email);
  await field('Password').fill(password);
  await field('Confirm password').fill(password);
  await page.getByRole('checkbox').check();
  await button('Create account').click();
  await expect(page.getByText(/check your inbox/i)).toBeVisible({ timeout: 12000 });
  const token = await localApi();
  expect(token.length).toBe(64);
  await page.goto('/verify-email?token=' + token);
  await field('Password').fill(password);
  await button('Verify email').click();
  await expect(page.getByText(/Email verified/)).toBeVisible();
  await link('Back to log in').click();
  await field('Email').fill(email);
  await field('Password').fill(password);
  await button('Log in').click();
  await expect(page.getByText('Recent invoices')).toBeVisible({ timeout: 16000 });
  await page.reload();
  await expect(page.getByText('Recent invoices')).toBeVisible();
  await link('Create invoice').click();
  await expect(page.locator('.template-card')).toHaveCount(6);
  await page.setViewportSize({ width: 1440, height: 1050 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(page.locator('.paper[data-concept]')).toHaveCount(6);
  if (process.env.UI_CAPTURE_DIR)
    await page.screenshot({ path: process.env.UI_CAPTURE_DIR + '/gallery.png', fullPage: true });
  await button('Preview Editorial').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByLabel('Show standard PDF layout').check();
  await expect(page.locator('.template-card [data-concept]')).toHaveCount(0);
  await page.getByLabel('Show standard PDF layout').uncheck();
  await button('Use Modern').click();
  await expect(button('Use Modern')).toHaveAttribute('aria-pressed', 'true');
  await expect(button('Use Executive')).toBeDisabled();
  await button('Create draft').click();
  const currency = page.getByRole('combobox', { name: 'Currency', exact: true });
  await currency.selectOption('EUR');
  await expect(currency).toHaveValue('EUR');
  await currency.selectOption('USD');
  await page.locator('summary').filter({ hasText: 'Template and style' }).click();
  await expect(page.locator('.sticky-preview .paper')).toHaveAttribute('data-concept', 'modern');
  await button('Use Minimal').click();
  await expect(page.locator('.sticky-preview .paper')).toHaveAttribute('data-concept', 'minimal');
  await expect(button('Use Minimal')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('summary').filter({ hasText: 'Template and style' }).click();
  await field('Business name').fill('Sample Studio');
  await field('Country code').first().fill('IN');
  await field('Client name').fill('Test Client');
  await button('Add item').click();
  await field('Product or service').fill('Design');
  await field('Quantity').fill('2.5');
  await field('Unit price').fill('120.50');
  await page.getByRole('combobox', { name: 'Discount' }).selectOption('percentage');
  await field('Discount %').fill('10');
  await page.getByLabel(/Add manual tax/).check();
  await field('Tax %').fill('18');
  await page.locator('summary').filter({ hasText: 'Signature' }).click();
  await field('Signature text').fill('Sample');
  await expect(page.getByText('Saved', { exact: true })).toBeVisible({ timeout: 9000 });
  await page.reload();
  await expect(field('Quantity')).toHaveValue('2.5');
  await expect(page.locator('.sticky-preview .paper-total')).toContainText('319.92');
  if (process.env.UI_CAPTURE_DIR) {
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: process.env.UI_CAPTURE_DIR + '/editor.png' });
  }
  page.on('dialog', (d) => d.accept());
  await button('Publish').click();
  await expect(page.getByText('INV-0001 · published')).toBeVisible({ timeout: 15000 });
  await button('Preview PDF').click();
  await expect(page.locator('iframe[title="Final invoice"]')).toHaveAttribute('src', /^blob:/);
  await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();
  const promise = page.waitForEvent('download');
  await button('Download PDF').click();
  const file = await promise;
  expect(file.suggestedFilename()).toBe('InvoiceSide-INV-0001.pdf');
  expect(
    (await (await import('node:fs/promises')).readFile(await file.path())).subarray(0, 4).toString(),
  ).toBe('%PDF');
  await button('Archive').click();
  await button('Unarchive').click();
  await expect(button('Archive')).toBeVisible();
  await button('Move to trash').click();
  await link('Trash').click();
  await button('Actions').click();
  await button('Restore').click();
  await expect(page.getByText('No matching invoices.')).toBeVisible();
  await link('Published').click();
  await expect(page.getByText('INV-0001', { exact: true })).toBeVisible();
  await button('Actions').click();
  await button('Duplicate').click();
  await expect(field('Quantity')).toHaveValue('2.5');
  // A separate authenticated session edits the same draft. Stale saves must stop.
  const base = 'http://127.0.0.1:5102/api/v1';
  const login = await request.post(base + '/auth/login', {
    headers: { Origin: 'http://127.0.0.1:3102' },
    data: { email, password },
  });
  expect(login.status()).toBe(200);
  const headers = { Authorization: 'Bearer ' + (await login.json()).data.accessToken };
  const endpoint = base + '/invoices/' + page.url().split('/').at(-2);
  const current = (await (await request.get(endpoint, { headers })).json()).data;
  const updated = await request.patch(endpoint, {
    headers,
    data: { version: current.version, title: 'Other session' },
  });
  expect(updated.status()).toBe(200);
  await field('Invoice title').fill('Stale change');
  await button('Save').click();
  await expect(button('Reload saved version')).toBeVisible();
  await button('Reload saved version').click();
  await expect(field('Invoice title')).toHaveValue('Other session');
  await button('Log out').click();
  await expect(field('Password')).toBeVisible();
  await page.goto('/dashboard');
  await expect(field('Password')).toBeVisible();
  expect(errors).toEqual([]);
});
