import { test, expect } from './fixture';
import { randomUUID } from 'node:crypto';
import AxeBuilder from '@axe-core/playwright';
test('profiles, image signatures, preferences, mobile preview and recovery', async ({
  page,
  request,
  localApi,
}) => {
  const email = randomUUID() + '@example.test',
    password = 'Sandbox-' + randomUUID(),
    api = 'http://127.0.0.1:5102/api/v1';
  expect(
    (
      await request.post(api + '/auth/register', {
        data: { email, password, confirmPassword: password, fullName: 'Mobile Studio', acceptTerms: true },
      })
    ).status(),
  ).toBe(202);
  expect(
    (
      await request.post(api + '/auth/verify-email', { data: { password, token: await localApi() } })
    ).status(),
  ).toBe(200);
  const field = (label: string) => page.getByLabel(label, { exact: true }),
    btn = (name: string) => page.getByRole('button', { name, exact: true }),
    link = (name: string) => page.getByRole('link', { name, exact: true }).first();
  await page.goto('/login');
  await field('Email').fill(email);
  await field('Password').fill(password);
  await btn('Log in').click();
  await link('Settings').click();
  await page.getByRole('combobox', { name: 'Theme' }).selectOption('dark');
  await btn('Save settings').click();
  await expect(page.locator('.workspace')).toHaveClass(/dark/);
  if (process.env.UI_CAPTURE_DIR) await page.screenshot({ path: process.env.UI_CAPTURE_DIR + '/dark.png' });
  await link('Business').click();
  await field('Business name').fill('Mobile Studio');
  await field('Country code').fill('IN');
  await field('Email').fill('example@example.test');
  await field('Website').fill('https://example.test');
  await btn('Save business').click();
  await expect(page.getByText('Business profile saved.')).toBeVisible();
  await field('Email').clear();
  await field('Website').clear();
  await btn('Save business').click();
  await expect(page.getByText('Business profile saved.')).toBeVisible();
  await link('Clients').click();
  await btn('Add client').click();
  await field('Client name').fill('Example Client');
  await btn('Save client').click();
  await expect(page.getByText('Example Client')).toBeVisible();
  await link('Create invoice').click();
  await btn('Create draft').click();
  await expect(field('Business name')).toHaveValue('Mobile Studio');
  await btn('Example Client').click();
  await expect(field('Client name')).toHaveValue('Example Client');
  await page.locator('summary').filter({ hasText: 'Signature' }).click();
  await btn('Draw').click();
  const pad = page.locator('.pad');
  await pad.scrollIntoViewIfNeeded();
  const box = (await pad.boundingBox())!;
  await page.mouse.move(box.x + 15, box.y + 15);
  await page.mouse.down();
  await page.mouse.move(box.x + 120, box.y + 65, { steps: 10 });
  await page.mouse.up();
  await btn('Use drawing').click();
  await expect(page.locator('.sticky-preview img')).toBeVisible();
  await field('Save for reuse as').fill('Studio mark');
  await btn('Save signature').click();
  await expect(btn('Use Studio mark')).toBeVisible();
  await btn('Upload / paste').click();
  await page.locator('input[type=file]').last().setInputFiles('src/app/icon.png');
  await expect(page.locator('.asset')).toBeVisible();
  const pasted = page.waitForResponse(
    (r) => r.url().includes('/uploads?purpose=signature') && r.request().method() === 'POST',
  );
  await page
    .locator('input[type=file]')
    .last()
    .evaluate(async (el) => {
      const bytes = await (await fetch('/icon.png')).blob();
      const transfer = new DataTransfer();
      transfer.items.add(new File([bytes], 'sample.png', { type: 'image/png' }));
      el.dispatchEvent(
        new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: transfer }),
      );
    });
  expect((await pasted).status()).toBe(201);
  await expect(page.getByText('Saved', { exact: true })).toBeVisible({ timeout: 8000 });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.scrollTo(0, 0));
  if (process.env.UI_CAPTURE_DIR)
    await page.screenshot({ path: process.env.UI_CAPTURE_DIR + '/mobile-editor.png' });
  await btn('Preview').click();
  await expect(page.locator('.sticky-preview')).toBeVisible();
  expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(390);
  await btn('Edit').click();
  expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(390);
  const scan = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect.soft(scan.violations.map((v) => [v.id, v.nodes[0].target])).toEqual([]);
  await btn('Open menu').click();
  await btn('Log out').click();
  await link('Forgot password?').click();
  await expect(page.getByRole('heading', { name: 'Send reset link' })).toBeVisible();
  await field('Email').fill(email);
  await btn('Send reset link').click();
  await expect(page.getByText(/check your inbox/)).toBeVisible();
  await page.goto('/reset-password?token=' + (await localApi()));
  await field('New password').fill(password + 'new');
  await field('Confirm password').fill(password + 'new');
  await btn('Reset password').click();
  await expect(page.getByText(/Sign in with your new password/)).toBeVisible();
});
