import { expect, test } from '@playwright/test';

test('shows the title', async ({ page }) => {
  await page.goto('/');
  const title = await page.evaluate(() => document.title);
  expect(title).toBe('Home');
});
