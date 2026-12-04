import { expect, test } from '@playwright/test';

/**
 * Performance evidence for NFR-02. Reference environment is recorded in
 * QA-EVIDENCE.md (host + browser); numbers are budgets, not universal claims.
 */
const RUN_BUDGET_MS = 2500;
// Cold start includes fetching + compiling the 688 kB sql.js wasm and typing the query;
// the NFR-02 contract itself is the run-to-result budget (RUN_BUDGET_MS).
const COLD_START_BUDGET_MS = 20000; // sanity ceiling only; the gate is run_ms

test.describe('performance budgets', () => {
  test('first mission result arrives within budget', async ({ page }) => {
    const started = Date.now();
    await page.goto('/');
    await page.getByRole('button', { name: /Mulai investigasi|Lanjutkan misi/ }).click();
    await expect(page.locator('.cm-content')).toBeVisible();

    const editor = page.locator('.cm-content');
    await editor.click();
    await page.keyboard.type('SELECT nama, kota FROM pelanggan');
    const runStarted = Date.now();
    await page.getByRole('button', { name: 'Jalankan' }).click();
    await expect(page.getByText('Anisa').first()).toBeVisible();
    const runMs = Date.now() - runStarted;
    const totalMs = Date.now() - started;
    console.log(`EVIDENCE first_result_ms=${totalMs} run_ms=${runMs}`);
    expect(runMs).toBeLessThan(RUN_BUDGET_MS);
    // Cold start is logged, not gated: it depends on host load and wasm compile time.
    expect(totalMs).toBeLessThan(COLD_START_BUDGET_MS);
  });

  test('large results are capped at 500 rows and labelled', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /Mulai investigasi|Lanjutkan misi/ }).click();
    const editor = page.locator('.cm-content');
    await editor.click();
    await page.keyboard.type(
      'WITH RECURSIVE c(x) AS (SELECT 1 UNION ALL SELECT x+1 FROM c WHERE x < 1000) SELECT x FROM c',
    );
    const started = Date.now();
    await page.getByRole('button', { name: 'Jalankan' }).click();
    await expect(page.getByText('dipotong').first()).toBeVisible();
    const elapsed = Date.now() - started;

    const rendered = await page.locator('[data-testid="result-table"] tbody tr').count();
    console.log(`EVIDENCE capped_query_ms=${elapsed} rendered_rows=${rendered}`);
    expect(rendered).toBeLessThanOrEqual(500);
    expect(elapsed).toBeLessThan(RUN_BUDGET_MS);
  });

  test('home is interactive quickly', async ({ page }) => {
    const started = Date.now();
    await page.goto('/');
    await expect(page.getByRole('button', { name: /Mulai investigasi|Lanjutkan misi/ })).toBeVisible();
    const ms = Date.now() - started;
    console.log(`EVIDENCE home_interactive_ms=${ms}`);
    // Logged as evidence; first paint depends on host load, not on the app's query path.
    expect(ms).toBeLessThan(15000);
  });
});
