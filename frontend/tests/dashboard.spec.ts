import { test, expect } from './fixture';
import { randomUUID } from 'node:crypto';
test('dashboard routes and responsive controls', async ({ page, request, localApi }) => {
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
  await expect(page.locator('.stats')).toBeVisible();
  const dir = process.env.UI_CAPTURE_DIR;
  const capture = async (key: string) => {
    if (dir) await page.screenshot({ path: dir + '/' + key + '.png', animations: 'disabled' });
  };
  await link('Create invoice').click();
  await btn('Create draft').click();
  await field('Business name').fill('North Studio');
  await field('Client name').fill('Orbit Co');
  await btn('Add item').click();
  await field('Product or service').fill('Production');
  await field('Unit price').fill('925');
  await expect(page.getByText('Saved', { exact: true })).toBeVisible({ timeout: 9000 });
  for (const part of ['Template and style', 'Signature']) {
    const summary = page.locator('summary').filter({ hasText: part });
    await summary.click();
    await summary.evaluate((el) => el.scrollIntoView({ block: 'start' }));
    await capture(part.split(' ')[0]);
    await summary.click();
  }
  for (const route of [
    '',
    'invoices',
    'drafts',
    'published',
    'archived',
    'trash',
    'clients',
    'templates',
    'settings',
    'settings/business',
    'settings/security',
    'settings/billing',
  ]) {
    await page.goto('/dashboard' + (route ? '/' + route : ''));
    await expect(page.locator('.work-main')).toBeVisible();
    await page.waitForLoadState('networkidle');
    for (const width of [1366, 820, 390]) {
      await page.setViewportSize({ width, height: 860 });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect.soft(overflow, route + ' ' + width).toBeLessThanOrEqual(0);
      await capture((route.replace('/', '-') || 'overview') + width);
    }
    if (route === 'invoices') {
      await expect(btn('Actions')).toBeInViewport();
      const amount = page.locator('.invoice-ledger td:nth-child(5)');
      await expect(amount).toBeInViewport();
      await expect(amount).toHaveCSS('text-align', 'right');
    }
    await page.setViewportSize({ width: 1366, height: 860 });
    if (route === 'invoices') {
      const action = btn('Actions');
      const before = await action.boundingBox();
      await action.hover();
      expect(await action.boundingBox()).toEqual(before);
      await action.focus();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('dialog')).toBeVisible();
      await capture('actions');
      await page.keyboard.press('Escape');
    }
    if (route === 'templates') {
      await expect(page.locator('.template-card [data-concept]')).toHaveCount(6);
      await expect(btn('Create draft')).toBeEnabled();
      await page.setViewportSize({ width: 1366, height: 2000 });
      await page.evaluate(() => document.fonts.ready);
      if (dir)
        await page
          .locator('.template-grid')
          .screenshot({ path: dir + '/concepts.png', animations: 'disabled' });

      for (const title of ['Classic', 'Modern', 'Minimal', 'Executive', 'Creative', 'Editorial']) {
        await btn('Preview ' + title).click();
        await expect(page.getByRole('dialog')).toBeVisible();
        const sheet = page.locator('dialog .paper');
        await expect(sheet.locator('.paper-total')).toContainText('3939.84');
        expect(await sheet.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
        if (dir)
          await page
            .locator('dialog .paper')
            .screenshot({ path: dir + '/' + title + '.png', animations: 'disabled' });
        await btn('Enlarge').click();
        await expect(btn('Fit page width')).toBeVisible();
        await page.keyboard.press('Escape');
      }
    }
    if (route === 'settings') {
      await page.getByRole('combobox', { name: 'Theme' }).selectOption('dark');
      await btn('Save settings').click();
      await expect(page.locator('.workspace')).toHaveClass(/dark/);
    }
  }
});
