import { expect, test } from '@playwright/test';

const FRAMES = 'docs/design/frames';

async function openMission(page: import('@playwright/test').Page) {
  await page.goto('/');
  await page.getByRole('button', { name: /Mulai investigasi|Lanjutkan misi/ }).click();
  await expect(page.locator('.cm-content')).toBeVisible();
}

test.describe('resizable lab layout', () => {
  test('drag and keyboard resize the data panel', async ({ page }) => {
    await openMission(page);
    const handle = page.getByRole('separator', { name: 'Lebar panel data' });
    await expect(handle).toBeVisible();
    const panel = page.locator('[style*="--left-pane"]');
    const before = (await panel.boundingBox())!.width;

    const box = (await handle.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 70, box.y + box.height / 2, { steps: 8 });
    await page.mouse.up();
    const afterDrag = (await panel.boundingBox())!.width;
    expect(afterDrag).toBeGreaterThan(before + 40);

    await handle.focus();
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    const afterKeys = (await panel.boundingBox())!.width;
    expect(afterKeys).toBeLessThan(afterDrag - 20);
    await expect(handle).toHaveAttribute('aria-valuenow', String(Math.round(afterKeys)));
  });

  test('drag resizes the coach panel and the editor/results split', async ({ page }) => {
    await openMission(page);
    const coach = page.locator('[style*="--right-pane"]');
    const coachBefore = (await coach.boundingBox())!.width;
    const coachHandle = page.getByRole('separator', { name: 'Lebar panel coach' });
    const coachBox = (await coachHandle.boundingBox())!;
    await page.mouse.move(coachBox.x + coachBox.width / 2, coachBox.y + coachBox.height / 2);
    await page.mouse.down();
    await page.mouse.move(coachBox.x + coachBox.width / 2 - 60, coachBox.y + coachBox.height / 2, {
      steps: 8,
    });
    await page.mouse.up();
    expect((await coach.boundingBox())!.width).toBeGreaterThan(coachBefore + 40);

    const split = page.getByRole('separator', { name: 'Tinggi editor SQL' });
    const editor = page.locator('.cm-editor');
    const editorBefore = (await editor.boundingBox())!.height;
    const splitBox = (await split.boundingBox())!;
    await page.mouse.move(splitBox.x + splitBox.width / 2, splitBox.y + splitBox.height / 2);
    await page.mouse.down();
    await page.mouse.move(splitBox.x + splitBox.width / 2, splitBox.y + 60, { steps: 8 });
    await page.mouse.up();
    expect((await editor.boundingBox())!.height).toBeGreaterThan(editorBefore + 30);
  });

  test('double-click restores the default pane width', async ({ page }) => {
    await openMission(page);
    const handle = page.getByRole('separator', { name: 'Lebar panel data' });
    await handle.focus();
    await page.keyboard.press('End');
    const panel = page.locator('[style*="--left-pane"]');
    expect((await panel.boundingBox())!.width).toBeGreaterThan(400);
    await handle.dblclick();
    expect(Math.round((await panel.boundingBox())!.width)).toBe(280);
  });
});

test.describe('palette options', () => {
  test('switching palette persists and is announced by the swatch state', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Ganti warna aksen' }).click();
    await page.getByRole('button', { name: /Indigo/ }).click();
    await expect(page.locator('html')).toHaveAttribute('data-palette', 'indigo');

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-palette', 'indigo');

    // Back to the default so screenshots and later tests start from teal.
    await page.getByRole('button', { name: 'Ganti warna aksen' }).click();
    await page.getByRole('button', { name: /Teal/ }).click();
  });

  test('captures every palette for comparison', async ({ page }) => {
    await page.goto('/');
    for (const [id, label] of [
      ['teal', 'Teal'],
      ['indigo', 'Indigo'],
      ['plum', 'Plum'],
      ['forest', 'Forest'],
    ] as const) {
      await page.getByRole('button', { name: 'Ganti warna aksen' }).click();
      await page.getByRole('button', { name: new RegExp(label) }).click();
      await page.screenshot({ path: `${FRAMES}/palette-${id}.png` });
    }
    await page.getByRole('button', { name: 'Ganti warna aksen' }).click();
    await page.getByRole('button', { name: /Teal/ }).click();
  });
});

test.describe('responsive lab at a 1267 px window', () => {
  test('coach content and the page never overflow horizontally', async ({ page }) => {
    await page.setViewportSize({ width: 1267, height: 662 });
    await openMission(page);

    const coachHandle = page.getByRole('separator', { name: 'Lebar panel coach' });
    await coachHandle.focus();
    await page.keyboard.press('Home'); // minimum width

    const coach = page.locator('[style*="--right-pane"]');
    const coachBox = await coach.evaluate((el) => ({
      scroll: el.scrollWidth,
      client: el.clientWidth,
      right: el.getBoundingClientRect().right,
    }));
    expect(coachBox.scroll).toBeLessThanOrEqual(coachBox.client + 1);
    expect(coachBox.right).toBeLessThanOrEqual(1267);

    const pageOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(pageOverflow).toBeLessThanOrEqual(1);

    // Nothing inside the coach may paint past its right edge (clipping check).
    const inner = await coach.evaluate((el) => {
      const box = el.getBoundingClientRect();
      let max = 0;
      for (const child of el.querySelectorAll('*')) {
        const rect = child.getBoundingClientRect();
        if (rect.width > 0 && rect.right > max) max = rect.right;
      }
      return { max, right: box.right };
    });
    expect(inner.max).toBeLessThanOrEqual(inner.right + 1);
  });

  test('mission title wraps instead of pushing the layout', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await openMission(page);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });
});
