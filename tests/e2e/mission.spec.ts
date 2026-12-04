import { expect, test } from '@playwright/test';

test.describe('mission lab journey', () => {
  test('home loads and the first mission can be run and checked', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));

    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Bawa pertanyaanmu');

    await page.getByRole('button', { name: /Mulai investigasi|Lanjutkan misi/ }).click();
    await expect(
      page.getByRole('heading', { level: 1, name: /Siapa saja pelanggan/ }),
    ).toBeVisible();

    const editor = page.locator('.cm-content');
    await expect(editor).toBeVisible();
    await editor.click();
    await page.keyboard.type('SELECT nama, kota FROM pelanggan');
    await page.keyboard.press('ControlOrMeta+Enter');

    await expect(page.getByText(/^\d+ baris$/).first()).toBeVisible();
    await expect(page.getByText('Anisa').first()).toBeVisible();

    await page.getByRole('button', { name: 'Periksa' }).click();
    await expect(page.getByText('Temuanmu cocok', { exact: true })).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('wrong answer produces an actionable diagnosis, not judgement', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /Mulai investigasi|Lanjutkan misi/ }).click();

    const editor = page.locator('.cm-content');
    await editor.click();
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.type('SELECT * FROM pelanggan');
    await page.getByRole('button', { name: 'Periksa' }).click();

    await expect(page.getByText('Jumlah kolom belum sesuai', { exact: true })).toBeVisible();
  });
});
