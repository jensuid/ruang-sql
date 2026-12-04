import { expect, test } from '@playwright/test';

test.describe('editor clear button', () => {
  test('empties the mission editor and its draft', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /Mulai investigasi|Lanjutkan misi/ }).click();
    const editor = page.locator('.cm-content');
    await editor.click();
    await page.keyboard.type('SELECT * FROM pelanggan');
    await expect(editor).toContainText('SELECT * FROM pelanggan');

    await page.getByRole('button', { name: 'Bersihkan editor SQL' }).click();
    await expect(editor).not.toContainText('SELECT * FROM pelanggan');

    // The cleared draft survives a reload (autosave wrote the empty state).
    await page.waitForTimeout(500);
    await page.reload();
    await page.getByRole('button', { name: /Lanjutkan misi terakhir/ }).click();
    await expect(page.locator('.cm-content')).toBeVisible();
    await expect(page.locator('.cm-content')).not.toContainText('SELECT * FROM pelanggan');
  });

  test('empties the Explore editor', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Explore', exact: true }).click();
    const editor = page.locator('.cm-content');
    await expect(editor).toBeVisible();
    await expect(page.getByText('Siap', { exact: true })).toBeVisible();
    await editor.click();
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.type('SELECT 1');
    await page.getByRole('button', { name: 'Bersihkan editor SQL' }).click();
    await expect(editor).not.toContainText('SELECT 1');
  });
});

test.describe('learning report', () => {
  test('reflects a passed mission and exports without SQL text', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /Mulai investigasi|Lanjutkan misi/ }).click();
    const editor = page.locator('.cm-content');
    await editor.click();
    await page.keyboard.type('SELECT nama, kota FROM pelanggan');
    await page.getByRole('button', { name: 'Periksa' }).click();
    await expect(page.getByText('Temuanmu cocok', { exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'Karya', exact: true }).click();
    await expect(page.getByText('Laporan belajar')).toBeVisible();
    await expect(
      page.getByText('First value (menyelesaikan misi pengantar)'),
    ).toBeVisible();
    await expect(page.getByText('Per skill')).toBeVisible();

    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'JSON', exact: true }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/ruang-sql-laporan-\d{4}-\d{2}-\d{2}\.json/);

    const path = await download.path();
    const fs = await import('node:fs');
    const report = fs.readFileSync(path!, 'utf8');
    expect(report).toContain('"funnel"');
    expect(report).toContain('"metrics"');
    expect(report).not.toContain('SELECT nama');
  });
});
