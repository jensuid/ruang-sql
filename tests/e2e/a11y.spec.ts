import { expect, test, type Page } from '@playwright/test';

/** Press Tab until the focused element satisfies a DOM-only predicate. */
async function tabUntil(page: Page, predicate: string, max = 80): Promise<boolean> {
  for (let i = 0; i < max; i += 1) {
    await page.keyboard.press('Tab');
    const hit = await page.evaluate(predicate);
    if (hit) return true;
  }
  return false;
}

async function auditMarkup(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const issues: string[] = [];
    for (const button of document.querySelectorAll('button')) {
      const name = (button.getAttribute('aria-label') ?? button.textContent ?? '').trim();
      if (!name) issues.push(`button without name: ${button.outerHTML.slice(0, 80)}`);
    }
    for (const input of document.querySelectorAll('input')) {
      if (input.type === 'hidden') continue;
      const labelled =
        (input.id && document.querySelector(`label[for="${CSS.escape(input.id)}"]`)) ||
        input.getAttribute('aria-label');
      if (!labelled) issues.push(`input without label: ${input.outerHTML.slice(0, 80)}`);
    }
    for (const image of document.querySelectorAll('img')) {
      // Decorative/hidden widgets (e.g. CodeMirror's aria-hidden buffer) are
      // excluded from the accessibility tree, so alt text is not required.
      if (image.getAttribute('aria-hidden') === 'true') continue;
      if (!image.hasAttribute('alt')) issues.push(`img without alt: ${image.outerHTML.slice(0, 120)}`);
    }
    const h1s = document.querySelectorAll('h1');
    if (h1s.length !== 1) issues.push(`expected 1 h1, found ${h1s.length}`);
    for (const node of document.querySelectorAll('[tabindex]')) {
      const value = Number(node.getAttribute('tabindex'));
      if (value > 0) issues.push(`positive tabindex: ${node.outerHTML.slice(0, 80)}`);
    }
    if (document.querySelectorAll('[aria-live]').length === 0) {
      issues.push('no aria-live region on the screen');
    }
    return issues;
  });
}

test.describe('accessibility', () => {
  test('the core mission flow works with the keyboard only', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Bawa pertanyaanmu');

    // First Tab is the skip link, and it is visibly focusable.
    await page.keyboard.press('Tab');
    const skip = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      return { text: el?.textContent ?? '', outline: getComputedStyle(el!).outlineStyle };
    });
    expect(skip.text).toContain('Lompat ke konten utama');
    expect(skip.outline).not.toBe('none');

    const reachedCta = await tabUntil(
      page,
      "document.activeElement?.textContent?.includes('Mulai investigasi') || document.activeElement?.textContent?.includes('Lanjutkan misi')",
    );
    expect(reachedCta).toBe(true);
    await page.keyboard.press('Enter');
    await expect(
      page.getByRole('heading', { level: 1, name: /Siapa saja pelanggan/ }),
    ).toBeVisible();
    // The worker must be ready before the keyboard shortcut can run anything.
    await expect(page.getByText(/tabel siap/)).toBeVisible();

    const reachedEditor = await tabUntil(
      page,
      "document.activeElement?.classList?.contains('cm-content')",
    );
    expect(reachedEditor).toBe(true);

    await page.keyboard.type('SELECT nama, kota FROM pelanggan');
    await page.keyboard.press('ControlOrMeta+Enter');
    await expect(page.getByText('Anisa').first()).toBeVisible();

    await page.keyboard.press('ControlOrMeta+Shift+Enter');
    await expect(page.getByText('Temuanmu cocok', { exact: true })).toBeVisible();
  });

  test('every screen has labels, one h1 and a live region', async ({ page }) => {
    await page.goto('/');
    expect(await auditMarkup(page)).toEqual([]);

    await page.getByRole('button', { name: 'Misi', exact: true }).click();
    expect(await auditMarkup(page)).toEqual([]);

    await page.getByRole('button', { name: /Siapa saja pelanggan/ }).first().click();
    await expect(page.locator('.cm-content')).toBeVisible();
    expect(await auditMarkup(page)).toEqual([]);

    await page.getByRole('button', { name: 'Explore', exact: true }).click();
    await expect(page.getByText('Sandbox bebas')).toBeVisible();
    expect(await auditMarkup(page)).toEqual([]);

    await page.getByRole('button', { name: 'Skill', exact: true }).click();
    expect(await auditMarkup(page)).toEqual([]);

    await page.getByRole('button', { name: 'Karya', exact: true }).click();
    expect(await auditMarkup(page)).toEqual([]);
  });

  test('status changes are announced', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /Mulai investigasi|Lanjutkan misi/ }).click();
    const editor = page.locator('.cm-content');
    await editor.click();
    await page.keyboard.type('SELECT nama FROM pelanggan WHERE kota IS NULL');
    await page.getByRole('button', { name: 'Periksa' }).click();

    const live = page
      .locator('[aria-live="polite"]')
      .filter({ hasText: /Temuanmu cocok|Memeriksa/ });
    await expect(live.first()).toBeAttached();
  });
});
