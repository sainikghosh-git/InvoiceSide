import { randomUUID } from 'node:crypto';
import { test, expect } from './fixture';

test('signup, pending login and repeat signup each deliver without manual resend', async ({ page, localApi }) => {
  const email = randomUUID() + '@example.test';
  const first = randomUUID(), second = randomUUID();
  const field = (label: string) => page.getByLabel(label, { exact: true });
  const click = (name: string) => page.getByRole('button', { name, exact: true }).click();
  async function signup(password: string) {
    await page.goto('/signup');
    await field('Full name').fill('Example');
    await field('Email').fill(email);
    await field('Password').fill(password);
    await field('Confirm password').fill(password);
    await page.getByRole('checkbox').check();
    await click('Create account');
    await expect(page.getByText(/check your inbox/i)).toBeVisible();
    return localApi();
  }
  await signup(first);
  await page.goto('/login');
  await field('Email').fill(email);
  await field('Password').fill(first);
  await click('Log in');
  await expect(page.getByText(/check your inbox/i)).toBeVisible();
  await localApi();
  const token = await signup(second);
  await page.goto('/verify-email?token=' + token);
  await field('Password').fill(first);
  await click('Verify email');
  await expect(page.getByRole('main').getByRole('alert')).toContainText('password you chose');
  await field('Password').fill(second);
  await click('Verify email');
  await expect(page.getByText(/Email verified/)).toBeVisible();
  await page.goto('/login');
  await field('Email').fill(email);
  await field('Password').fill(second);
  await click('Log in');
  await expect(page.getByText('Recent invoices')).toBeVisible({ timeout: 16000 });
});
