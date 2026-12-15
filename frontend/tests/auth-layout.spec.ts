import { test, expect } from './fixture';
import AxeBuilder from '@axe-core/playwright';

test('auth layout, motion, reveal and keyboard navigation', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto('/login');
  const measure = async () => {
    await page.evaluate(() => document.fonts.ready);
    console.log(
      'Local browser sample',
      await page.evaluate(() => ({
        route: location.pathname,
        firstContentfulPaintMs: performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
        resourceBytes: performance
          .getEntriesByType('resource')
          .reduce((n, r) => n + (r as PerformanceResourceTiming).transferSize, 0),
      })),
    );
  };
  const rig = page.locator('.auth-rig');
  const transform = () => rig.evaluate((el) => getComputedStyle(el).transform);
  const start = await transform();
  await rig.hover();
  await expect.poll(transform).not.toBe(start);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(transform).toBe(start);
  await page.evaluate(() => document.fonts.ready);
  if (process.env.UI_CAPTURE_DIR)
    await page.screenshot({ path: process.env.UI_CAPTURE_DIR + '/login.png', fullPage: true });
  await measure();
  const toggle = page.getByRole('button', { name: 'Show password' });
  await toggle.focus();
  await page.keyboard.press('Space');
  await expect(page.getByLabel('Password', { exact: true })).toHaveAttribute('type', 'text');
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(result.violations.map((v) => v.id)).toEqual([]);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/signup');
  await expect(rig).toBeHidden();
  await expect(page.getByLabel('Full name')).toBeEnabled();
  await measure();
  if (process.env.UI_CAPTURE_DIR)
    await page.screenshot({ path: process.env.UI_CAPTURE_DIR + '/signup.png', fullPage: true });
});
