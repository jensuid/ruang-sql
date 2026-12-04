import { expect, test } from '@playwright/test';

test('a passed mission feeds the recommendation list on Home', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Mulai investigasi|Lanjutkan misi/ }).click();
  const editor = page.locator('.cm-content');
  await editor.click();
  await page.keyboard.type('SELECT nama, kota FROM pelanggan');
  await page.getByRole('button', { name: 'Periksa' }).click();
  await expect(page.getByText('Temuanmu cocok', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Beranda', exact: true }).click();
  await expect(page.getByText('Disarankan berikutnya')).toBeVisible();
  const list = page.locator('section', { hasText: 'Disarankan berikutnya' });
  await expect(list.getByRole('button', { name: 'Latih' }).first()).toBeVisible();
});
