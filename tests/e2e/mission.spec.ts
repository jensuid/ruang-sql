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

test.describe('hard acceptance criteria', () => {
  test('a runaway query is killed and the app stays usable (AC-03)', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /Mulai investigasi|Lanjutkan misi/ }).click();
    const editor = page.locator('.cm-content');
    await editor.click();
    await page.keyboard.type(
      'WITH RECURSIVE c(x) AS (SELECT 1 UNION ALL SELECT x+1 FROM c WHERE x < 200000000) SELECT COUNT(*) FROM c',
    );
    await page.getByRole('button', { name: 'Jalankan' }).click();
    await expect(page.getByText(/batas 5\d+ ms/)).toBeVisible({ timeout: 20_000 });

    // The runtime must recover: a new query still runs.
    await editor.click();
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.type('SELECT COUNT(*) AS jumlah FROM pelanggan');
    await page.getByRole('button', { name: 'Jalankan' }).click();
    await expect(page.getByText('24').first()).toBeVisible();
  });

  test('reset restores the seed after destructive SQL (AC-07, AC-10)', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /Mulai investigasi|Lanjutkan misi/ }).click();
    const editor = page.locator('.cm-content');
    await editor.click();
    await page.keyboard.type('DELETE FROM pelanggan; SELECT COUNT(*) FROM pelanggan');
    await page.getByRole('button', { name: 'Jalankan' }).click();
    await expect(page.getByText('0').first()).toBeVisible();

    await page.getByRole('button', { name: 'Reset sandbox ke data awal' }).click();
    await editor.click();
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.type('SELECT COUNT(*) AS jumlah FROM pelanggan');
    await page.getByRole('button', { name: 'Jalankan' }).click();
    await expect(page.getByText('24').first()).toBeVisible();
  });

  test('draft survives a reload (AC-08)', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /Mulai investigasi|Lanjutkan misi/ }).click();
    const editor = page.locator('.cm-content');
    await editor.click();
    await page.keyboard.type('SELECT nama FROM pelanggan WHERE kota IS NULL');
    await page.waitForTimeout(900);
    await page.reload();
    // Home remembers the last mission; the draft is restored when it reopens.
    await page.getByRole('button', { name: /Lanjutkan misi terakhir/ }).click();
    await expect(page.locator('.cm-content')).toContainText('SELECT nama FROM pelanggan');
  });
});
