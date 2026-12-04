import { expect, test } from '@playwright/test';

test.describe('dataset kedua — perpustakaan', () => {
  test('a library mission runs and passes against hidden fixtures', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Misi', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Perpustakaan kota' })).toBeVisible();
    await expect(page.getByText('perpustakaan@1')).toBeVisible();

    await page.getByRole('button', { name: /Buku sains apa saja/ }).click();
    await expect(
      page.getByRole('heading', { level: 1, name: /Buku sains apa saja/ }),
    ).toBeVisible();
    await expect(page.getByText('Perpustakaan kota').first()).toBeVisible();

    const editor = page.locator('.cm-content');
    await editor.click();
    await page.keyboard.type(
      "SELECT judul, tahun FROM buku WHERE kategori = 'Sains' ORDER BY tahun ASC, judul ASC",
    );
    await page.getByRole('button', { name: 'Jalankan' }).click();
    await expect(page.getByText('Sapiens').first()).toBeVisible();

    await page.getByRole('button', { name: 'Periksa' }).click();
    await expect(page.getByText('Temuanmu cocok', { exact: true })).toBeVisible();
  });

  test('Explore can switch datasets and keeps projects separate', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Explore', exact: true }).click();
    await expect(page.getByText('Siap', { exact: true })).toBeVisible();

    await page.getByLabel('Dataset').selectOption({ label: 'Perpustakaan kota' });
    await expect(page.getByText('Siap', { exact: true })).toBeVisible();

    const editor = page.locator('.cm-content');
    await editor.click();
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.type('SELECT COUNT(*) AS jumlah FROM buku');
    await page.getByRole('button', { name: 'Jalankan' }).click();
    await expect(page.getByText('15', { exact: true }).first()).toBeVisible();

    // Switching back restores the shop dataset.
    await page.getByLabel('Dataset').selectOption({ label: 'Toko kecil' });
    await expect(page.getByText('Siap', { exact: true })).toBeVisible();
    await editor.click();
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.type('SELECT COUNT(*) AS jumlah FROM pelanggan');
    await page.getByRole('button', { name: 'Jalankan' }).click();
    await expect(page.getByText('24', { exact: true }).first()).toBeVisible();
  });

  test('Home points to the second dataset', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('Perpustakaan kota')).toBeVisible();
    await page.getByRole('button', { name: 'Lihat 6 misi perpustakaan' }).click();
    await expect(page.getByRole('heading', { name: 'Perpustakaan kota' })).toBeVisible();
  });
});
