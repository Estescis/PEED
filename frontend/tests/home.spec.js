import { test, expect } from '@playwright/test';

test('PEED abre correctamente la página principal', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveURL(/localhost:5173/);

  await expect(page.locator('body')).not.toBeEmpty();
});