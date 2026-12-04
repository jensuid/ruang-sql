import { expect, test } from '@playwright/test';

test.describe('offline resilience (FR-25)', () => {
  test('reloads and still executes SQL with the network offline', async ({ page, context }) => {
    await page.goto('/');
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));

    // The first load registers the worker; reload once so every asset is fetched
    // through it and cached before we cut the network.
    const controlled = await page.evaluate(() => Boolean(navigator.serviceWorker.controller));
    if (!controlled) await page.reload();
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));

    // Warm the mission chunks and the sql.js wasm while still online.
    await page.getByRole('button', { name: /Mulai investigasi|Lanjutkan misi/ }).click();
    const warmEditor = page.locator('.cm-content');
    await expect(warmEditor).toBeVisible();
    await warmEditor.click();
    await page.keyboard.type('SELECT COUNT(*) AS jumlah FROM pelanggan');
    await page.getByRole('button', { name: 'Jalankan' }).click();
    await expect(page.getByText('24').first()).toBeVisible();

    await context.setOffline(true);

    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Bawa pertanyaanmu');

    await page.getByRole('button', { name: /Lanjutkan misi terakhir|Mulai investigasi/ }).click();
    const editor = page.locator('.cm-content');
    await expect(editor).toBeVisible();
    await editor.click();
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.type('SELECT COUNT(*) AS jumlah FROM pelanggan');
    await page.getByRole('button', { name: 'Jalankan' }).click();
    await expect(page.getByText('24').first()).toBeVisible();

    await context.setOffline(false);
  });
});

test.describe('content security policy', () => {
  test('wasm-backed queries run without CSP violations', async ({ page }) => {
    const violations: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error' && /Content Security Policy|Refused to/i.test(message.text())) {
        violations.push(message.text());
      }
    });

    await page.goto('/');
    await page.getByRole('button', { name: /Mulai investigasi|Lanjutkan misi/ }).click();
    const editor = page.locator('.cm-content');
    await expect(editor).toBeVisible();
    await editor.click();
    await page.keyboard.type('SELECT nama, kota FROM pelanggan');
    await page.getByRole('button', { name: 'Jalankan' }).click();
    await expect(page.getByText('Anisa').first()).toBeVisible();

    expect(violations).toEqual([]);
  });
});
