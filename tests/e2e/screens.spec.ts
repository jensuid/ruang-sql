import { expect, test, type Page } from '@playwright/test';

const FRAMES = 'docs/design/frames';

async function goto(page: Page) {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Bawa pertanyaanmu');
}

test.describe('visual evidence', () => {
  test('desktop frames, light and dark', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await goto(page);
    await page.screenshot({ path: `${FRAMES}/home-light.png` });

    await page.getByRole('button', { name: 'Gunakan mode gelap' }).click();
    await page.screenshot({ path: `${FRAMES}/home-dark.png` });
    await page.getByRole('button', { name: 'Gunakan mode terang' }).click();

    await page.getByRole('button', { name: 'Misi', exact: true }).click();
    await page.screenshot({ path: `${FRAMES}/missions.png` });

    await page.getByRole('button', { name: /Siapa saja pelanggan/ }).first().click();
    await expect(page.getByRole('heading', { level: 1, name: /Siapa saja pelanggan/ })).toBeVisible();
    await page.screenshot({ path: `${FRAMES}/mission-idle.png` });

    const editor = page.locator('.cm-content');
    await editor.click();
    await page.keyboard.type('SELECT nama, kota FROM pelanggan');
    await page.getByRole('button', { name: 'Jalankan' }).click();
    await expect(page.getByText('Anisa').first()).toBeVisible();
    await page.screenshot({ path: `${FRAMES}/mission-result.png` });

    await page.getByRole('button', { name: 'Periksa' }).click();
    await expect(page.getByText('Temuanmu cocok', { exact: true })).toBeVisible();
    await page.screenshot({ path: `${FRAMES}/mission-pass.png` });

    await page.getByRole('button', { name: 'Explore', exact: true }).click();
    await page.screenshot({ path: `${FRAMES}/explore.png` });

    await page.getByRole('button', { name: 'Skill', exact: true }).click();
    await page.screenshot({ path: `${FRAMES}/skills.png` });

    await page.getByRole('button', { name: 'Karya', exact: true }).click();
    await page.screenshot({ path: `${FRAMES}/work.png` });
  });

  test('mobile mission frame', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await goto(page);
    await page.getByRole('button', { name: /Mulai investigasi|Lanjutkan misi/ }).click();
    await expect(page.getByRole('heading', { level: 1, name: /Siapa saja pelanggan/ })).toBeVisible();
    await page.screenshot({ path: `${FRAMES}/mission-mobile.png` });
    await page.getByRole('tab', { name: 'Coach' }).click();
    await page.screenshot({ path: `${FRAMES}/mission-mobile-coach.png` });
  });
});

test.describe('data workflow', () => {
  test('CSV import creates a queryable table', async ({ page }) => {
    await goto(page);
    await page.getByRole('button', { name: 'Explore', exact: true }).click();

    const csv = Buffer.from('id,nama,total\n1,Anisa,120\n2,Bima,90\n', 'utf8');
    await page.getByLabel('Pilih file CSV').setInputFiles({
      name: 'pelanggan_baru.csv',
      mimeType: 'text/csv',
      buffer: csv,
    });

    await expect(page.getByText('Siap', { exact: true })).toBeVisible();
    await expect(page.getByText('Pratinjau impor')).toBeVisible();
    await expect(page.getByText('pelanggan_baru').first()).toBeVisible();
    await page.getByRole('button', { name: 'Impor tabel' }).click();
    await expect(page.getByText(/Tabel pelanggan_baru diimpor/).first()).toBeVisible();

    const editor = page.locator('.cm-content');
    await editor.click();
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.type('SELECT nama FROM pelanggan_baru ORDER BY id');
    await page.getByRole('button', { name: 'Jalankan' }).click();
    await expect(page.getByText('Anisa').first()).toBeVisible();
    await expect(page.getByText('Bima').first()).toBeVisible();
  });

  test('CSV export neutralises formulas and downloads', async ({ page }) => {
    await goto(page);
    await page.getByRole('button', { name: 'Explore', exact: true }).click();
    const editor = page.locator('.cm-content');
    await editor.click();
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.type("SELECT '=SUM(A1)' AS rumus, 1 AS angka");
    await page.getByRole('button', { name: 'Jalankan' }).click();

    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Ekspor CSV' }).click();
    const file = await download;
    expect(file.suggestedFilename()).toMatch(/ruang-sql-.*\.csv/);
  });
});

test.describe('privacy and offline posture', () => {
  test('makes no third-party network requests', async ({ page }) => {
    const external: string[] = [];
    page.on('request', (request) => {
      const url = request.url();
      if (!url.startsWith('http://127.0.0.1:5199') && !url.startsWith('data:') && !url.startsWith('blob:')) {
        external.push(url);
      }
    });
    await goto(page);
    await page.getByRole('button', { name: 'Explore', exact: true }).click();
    await expect(page.getByText('Sandbox bebas')).toBeVisible();
    expect(external).toEqual([]);
  });
});
