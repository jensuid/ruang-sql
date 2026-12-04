import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

test.describe('project package (FR-26)', () => {
  test('exports a project, resets, and restores it with data and queries', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Explore', exact: true }).click();
    await expect(page.getByText('Siap', { exact: true })).toBeVisible();

    // 1. Create real project content: an imported table + a saved query.
    const csv = Buffer.from('id,nama,total\n1,Anisa,120\n2,Bima,90\n', 'utf8');
    await page.getByLabel('Pilih file CSV').setInputFiles({
      name: 'pelanggan_baru.csv',
      mimeType: 'text/csv',
      buffer: csv,
    });
    await page.getByRole('button', { name: 'Impor tabel' }).click();
    await expect(page.getByText(/Tabel pelanggan_baru diimpor/).first()).toBeVisible();

    await page.getByRole('button', { name: 'Simpan query' }).click();
    await page.getByLabel('Nama query').fill('Pelanggan baru');
    await page.getByRole('button', { name: 'Simpan', exact: true }).click();
    await expect(page.getByText('Query tersimpan.')).toBeVisible();

    // 2. Export from My Work.
    await page.getByRole('button', { name: 'Karya', exact: true }).click();
    await expect(page.getByText('Pelanggan baru')).toBeVisible();
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Ekspor proyek' }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/ruang-sql-project-\d{4}-\d{2}-\d{2}\.json/);
    const path = await download.path();
    const packageJson = readFileSync(path!, 'utf8');
    const pkg = JSON.parse(packageJson) as { format: string; snapshot: string | null };
    expect(pkg.format).toBe('ruang-sql-project');
    expect(pkg.snapshot).toBeTruthy();

    // 3. Reset the project — snapshot and queries are gone.
    await page.getByRole('button', { name: 'Reset proyek lokal' }).click();
    await page.getByRole('button', { name: 'Reset', exact: true }).click();
    await expect(page.getByText(/Proyek lokal direset/)).toBeVisible();
    await expect(page.getByText('Pelanggan baru')).toHaveCount(0);

    // 4. Import the package back.
    await page.getByLabel('Pilih paket proyek (.json)').setInputFiles({
      name: 'project.json',
      mimeType: 'application/json',
      buffer: Buffer.from(packageJson, 'utf8'),
    });
    await expect(page.getByText('Pulihkan paket proyek?')).toBeVisible();
    await expect(page.getByText('Nama proyek')).toBeVisible();
    await page.getByRole('button', { name: 'Pulihkan' }).click();
    await expect(page.getByText(/Paket dipulihkan/)).toBeVisible();
    await expect(page.getByText('Pelanggan baru')).toBeVisible();

    // 5. The database snapshot really came back: the imported table is queryable.
    await page.getByRole('button', { name: 'Explore', exact: true }).click();
    await expect(page.getByText('Siap', { exact: true })).toBeVisible();
    const editor = page.locator('.cm-content');
    await editor.click();
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.type('SELECT COUNT(*) AS jumlah FROM pelanggan_baru');
    await page.getByRole('button', { name: 'Jalankan' }).click();
    await expect(page.getByText('2', { exact: true }).first()).toBeVisible();
  });

  test('rejects a foreign JSON file with a clear message', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Karya', exact: true }).click();
    await page.getByLabel('Pilih paket proyek (.json)').setInputFiles({
      name: 'bukan-paket.json',
      mimeType: 'application/json',
      buffer: Buffer.from('{"hello":"world"}', 'utf8'),
    });
    await expect(page.getByText(/Impor gagal: File ini bukan paket proyek/)).toBeVisible();
  });
});
