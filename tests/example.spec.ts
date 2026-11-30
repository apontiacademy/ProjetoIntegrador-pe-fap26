import { test, expect } from '@playwright/test';

test('example smoke test', async ({ page }) => {
  await page.setContent('<h1>Playwright + TypeScript</h1>');
  await expect(page.locator('h1')).toHaveText('Playwright + TypeScript');
});
