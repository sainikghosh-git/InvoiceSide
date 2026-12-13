import { test, expect } from './fixture';
import AxeBuilder from '@axe-core/playwright';
test('public pages, keyboard, motion, tablet and touch', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.name));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 120));
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await expect(page.getByText('5 published invoices per UTC month')).toBeVisible();
  const names = await page
    .locator('[class$="-root"]')
    .evaluateAll((els) => els.map((el) => el.className.replace(/-root$/, '')));
  expect(names).toEqual(
    'navigation hero customer-logos ai-enabled-framework framework-features cloud-deployment-and-preview nightwatch-and-front-end create-without-limits developer-testimonials amsterdam-community-event footer-links-and-newsletter laravel-wordmark'.split(
      ' ',
    ),
  );
  const tower = page.locator('.tower');
  const offset = () => tower.evaluate((el) => Number(getComputedStyle(el).getPropertyValue('--offset')));
  const scroll = async (y: number) => {
    await page.evaluate((top) => window.scrollTo(0, top), y);
  };
  await scroll(260);
  await expect.poll(offset).toBeLessThan(1);
  expect(await offset()).toBeGreaterThan(0);
  await scroll(600);
  await expect.poll(offset).toBe(0);
  await scroll(0);
  await expect.poll(offset).toBe(1);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(offset).toBe(0);
  await page.keyboard.press('Tab');
  await expect(page.getByText('Skip to content')).toBeFocused();
  await page.keyboard.press('Control+k');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByRole('switch').click();
  await expect(page.getByRole('switch')).not.toBeChecked();
  await page.locator('.chooser button').last().click();
  await expect(page.locator('.selected .serif')).toBeVisible();
  await page.getByRole('button', { name: 'See the invoice' }).click();
  await expect(page.getByRole('button', { name: 'Previous slide' })).toBeInViewport();
  if (process.env.UI_CAPTURE_DIR)
    await page.locator('.carousel').screenshot({ path: process.env.UI_CAPTURE_DIR + '/final-slide.png' });
  await page.locator('#faq summary').first().click();
  await expect(page.locator('#faq details').first()).toHaveAttribute('open', '');
  const scan = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect.soft(scan.violations.map((v) => [v.id, v.nodes[0].target])).toEqual([]);
  for (const width of [768, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await scroll(0);
    expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(width);
    await page.getByRole('button', { name: 'Menu', exact: true }).click();
    await expect(page.getByRole('navigation', { name: 'Mobile' })).toBeVisible();
    await page.keyboard.press('Escape');
  }
  for (const route of ['about', 'pricing', 'privacy', 'terms', 'login', 'signup', 'contact']) {
    await page.goto('/' + route);
    await expect(page.locator('h1')).toHaveCount(1);
    expect(await page.evaluate(() => document.body.scrollWidth), route).toBeLessThanOrEqual(390);
  }
  await page.getByLabel('Name', { exact: true }).fill('Local test');
  await page.getByLabel('Email', { exact: true }).fill('support@example.test');
  await page.getByLabel('Subject').fill('Demo');
  await page.getByLabel('Message').fill('Checking the contact form.');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByText(/message received/i)).toBeVisible();
  expect(errors).toEqual([]);
});
test('touch navigation and template changes', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:3102/');
  await expect(page.getByText('5 published invoices per UTC month')).toBeAttached();
  await page.getByRole('button', { name: 'Menu', exact: true }).tap();
  await page.getByRole('navigation', { name: 'Mobile' }).getByText('Templates').tap();
  await page.locator('.chooser button').last().tap();
  await expect(page.locator('.selected .serif')).toBeVisible();
  await context.close();
});
