import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';

const fixtures = join(process.cwd(), 'tests/fixtures/generated');

test.beforeAll(() => {
  execFileSync(process.execPath, ['tests/generate-fixtures.mjs'], { stdio: 'inherit' });
});

test('loads initial page with strict privacy, contract and 360px responsiveness', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if ((url.hostname !== '127.0.0.1' && url.hostname !== 'localhost') || request.method() !== 'GET' || request.postData()) {
      requests.push(request.url());
    }
  });

  await page.goto('/');

  // 1. Check title & brand
  await expect(page).toHaveTitle(/Lector/);
  await expect(page.locator('.brand')).toContainText('lector');

  // 2. Check ../../ home link
  const homeLink = page.locator('a.home-link');
  await expect(homeLink).toBeVisible();
  await expect(homeLink).toHaveAttribute('href', '../../');

  // 3. Check 360px viewport has NO horizontal scroll
  await page.setViewportSize({ width: 360, height: 740 });
  const hasNoHorizontalScroll = await page.evaluate(() => {
    return document.documentElement.scrollWidth <= document.documentElement.clientWidth;
  });
  expect(hasNoHorizontalScroll).toBe(true);

  // 4. Strict Privacy: Zero external network requests
  expect(requests).toEqual([]);

  // 5. Strict Privacy: Zero persistence in storage
  const storageState = await page.evaluate(() => ({
    localStorage: localStorage.length,
    sessionStorage: sessionStorage.length,
    cookies: document.cookie,
  }));
  expect(storageState).toEqual({ localStorage: 0, sessionStorage: 0, cookies: '' });
});

test('opens sample document, explores workspace and tabs', async ({ page }) => {
  await page.goto('/');

  // Welcome section is visible
  await expect(page.locator('#welcome')).toBeVisible();
  await expect(page.locator('#workspace')).toBeHidden();

  // Click try-sample button
  await page.locator('#try-sample').click();

  // Workspace should now be visible
  await expect(page.locator('#workspace')).toBeVisible();
  await expect(page.locator('#file-bar')).toBeVisible();
  await expect(page.locator('#file-name')).toContainText('sample_invoice.png');

  // Canvas is rendered
  const canvas = page.locator('#doc-canvas');
  await expect(canvas).toBeVisible();

  // Switch to Template Tab
  await page.locator('#tab-btn-template').click();
  await expect(page.locator('#tab-pane-template')).toBeVisible();

  // Check that 4 preset sample ROI fields exist
  await expect(page.locator('#roi-table tbody tr')).toHaveCount(4);

  // Switch to Filter Tab
  await page.locator('#tab-btn-filters').click();
  await expect(page.locator('#tab-pane-filters')).toBeVisible();
  await expect(page.locator('#filter-grayscale')).toBeVisible();

  // Switch back to Full Text Tab
  await page.locator('#tab-btn-text').click();
  await expect(page.locator('#tab-pane-text')).toBeVisible();

  // Toggle Warp Tool
  await page.locator('#tool-warp').click();
  await expect(page.locator('.warp-pin')).toHaveCount(4);

  // Close file returns to welcome
  await page.locator('#close-file').click();
  await expect(page.locator('#welcome')).toBeVisible();
  await expect(page.locator('#workspace')).toBeHidden();
});

test('handles file upload and resets correctly', async ({ page }) => {
  await page.goto('/');

  // Upload minimal PNG fixture
  await page.locator('#file-input').setInputFiles(join(fixtures, 'test-image.png'));

  await expect(page.locator('#workspace')).toBeVisible();
  await expect(page.locator('#file-name')).toHaveText('test-image.png');
});

const openSample = async (page: Page) => {
  await page.goto('/');
  await page.locator('#try-sample').click();
  await expect(page.locator('#workspace')).toBeVisible();
  await expect(page.locator('#progress')).toBeHidden();
};
const rectOf = async (page: Page, selector: string) => {
  const box = await page.locator(selector).first().boundingBox();
  if (!box) throw new Error(`${selector} is not on the page`);
  return box;
};
// The marks are drawn anew as the page changes size, so measure until they have settled.
const expectOverlayOnPage = (page: Page) =>
  expect(async () => {
    const canvas = await rectOf(page, '#doc-canvas');
    const overlay = await rectOf(page, '#overlay-layer');
    for (const key of ['x', 'y', 'width', 'height'] as const) expect(Math.abs(canvas[key] - overlay[key]), key).toBeLessThan(1.5);
    // The first sample field starts 180 px into a page 1240 px wide.
    const field = await rectOf(page, '.roi-box');
    expect(Math.abs(field.x - (canvas.x + (canvas.width * 180) / 1240))).toBeLessThan(2);
  }).toPass({ timeout: 5_000 });

test('fits the page to the panel and keeps the boxes on it through zooming and resizing', async ({ page }) => {
  await openSample(page);
  const panel = await rectOf(page, '#canvas-container');
  const canvas = await rectOf(page, '#doc-canvas');
  expect(canvas.height).toBeGreaterThan(panel.height * 0.8);
  expect(canvas.height).toBeLessThanOrEqual(panel.height);
  await expectOverlayOnPage(page);

  await page.locator('#zoom-in').click();
  await page.locator('#zoom-in').click();
  expect((await rectOf(page, '#doc-canvas')).width).toBeGreaterThan(canvas.width);
  await expectOverlayOnPage(page);

  await page.locator('#zoom-fit').click();
  await page.setViewportSize({ width: 1000, height: 640 });
  await expect(async () => {
    expect((await rectOf(page, '#doc-canvas')).height).toBeLessThanOrEqual((await rectOf(page, '#canvas-container')).height);
  }).toPass({ timeout: 5_000 });
  await expectOverlayOnPage(page);
});

test('marks a field by dragging over the page', async ({ page }) => {
  await openSample(page);
  await page.locator('#tool-roi').click();
  const canvas = await rectOf(page, '#doc-canvas');
  await page.mouse.move(canvas.x + 40, canvas.y + 200);
  await page.mouse.down();
  await page.mouse.move(canvas.x + 160, canvas.y + 240, { steps: 5 });
  await page.mouse.up();

  await expect(page.locator('#roi-table tbody tr')).toHaveCount(5);
  const drawn = await page.locator('.roi-box').last().boundingBox();
  expect(Math.abs(drawn!.x - (canvas.x + 40))).toBeLessThan(2);
  expect(Math.abs(drawn!.width - 120)).toBeLessThan(3);
});

test('reads the sample and its fields without sending or keeping anything', async ({ page }) => {
  const outside: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.protocol !== 'blob:' && url.hostname !== '127.0.0.1') outside.push(request.url());
    if (request.method() !== 'GET' || request.postData()) outside.push(`${request.method()} ${request.url()}`);
  });
  await openSample(page);

  await page.locator('#run-full-ocr').click();
  const text = page.locator('#full-text-output');
  await expect(text).toHaveValue(/INV-2026-1022/);
  // With the Korean data loaded the engine drops the comma after a leading 1 (README, 읽기의 한계). The field below gets it right.
  await expect(text).toHaveValue(/합계금액 +1,?500,000/);
  await expect(text).toHaveValue(/문서번호/);
  for (const row of ['복사용지', '화이트보드', '사무용 의자', '450,000']) await expect(text).toHaveValue(new RegExp(row));

  await page.locator('#tab-btn-template').click();
  await page.locator('#run-template-ocr').click();
  await expect(page.locator('#notice')).toContainText('칸 4개');
  const values = page.locator('#roi-table tbody tr .roi-value');
  await expect(values).toHaveText(['INV-2026-1022', '2026-10-22', '123-45-67890', '1,500,000']);
  await expect(page.locator('#error-message')).toBeHidden();

  expect(outside).toEqual([]);
  expect(await page.evaluate(async () => ({
    databases: (await indexedDB.databases()).length,
    local: localStorage.length,
    session: sessionStorage.length,
    caches: (await caches.keys()).length,
    cookies: document.cookie,
  }))).toEqual({ databases: 0, local: 0, session: 0, caches: 0, cookies: '' });
});

test('takes the text straight from a Korean PDF whose font is not embedded, one page at a time', async ({ page }) => {
  await page.goto('/');
  await page.locator('#file-input').setInputFiles(join(fixtures, 'korean.pdf'));
  await expect(page.locator('#page-indicator')).toHaveText('1 / 2');

  await page.locator('#run-full-ocr').click();
  const text = page.locator('#full-text-output');
  await expect(text).toHaveValue('도서관 이용 안내\n여는 시간 09:00');

  // The next page starts empty, so the first page's text cannot be taken for it.
  await page.locator('#page-next').click();
  await expect(page.locator('#page-indicator')).toHaveText('2 / 2');
  await expect(text).toHaveValue('');
  await page.locator('#run-full-ocr').click();
  await expect(text).toHaveValue('두 번째 쪽입니다\n문의는 안내대로');
});

test('starts clean with another file, and keeps the open one when a file cannot be read', async ({ page }) => {
  await openSample(page);
  await page.locator('#run-full-ocr').click();
  await expect(page.locator('#full-text-output')).toHaveValue(/INV-2026-1022/);

  await page.locator('#file-input').setInputFiles({ name: 'broken.png', mimeType: 'image/png', buffer: Buffer.from('not a picture') });
  await expect(page.locator('#error-message')).toContainText('broken.png');
  await expect(page.locator('#file-name')).toHaveText('sample_invoice.png');
  await expect(page.locator('#full-text-output')).toHaveValue(/INV-2026-1022/);

  await page.locator('#file-input').setInputFiles(join(fixtures, 'test-image.png'));
  await expect(page.locator('#file-name')).toHaveText('test-image.png');
  await expect(page.locator('#full-text-output')).toHaveValue('');
  await page.locator('#tab-btn-template').click();
  await expect(page.locator('#roi-table .empty-row')).toBeVisible();
  await expect(page.locator('.roi-box')).toHaveCount(0);
});

test('keeps a straightened page straight when a filter is applied', async ({ page }) => {
  await openSample(page);
  await page.locator('#tool-warp').click();
  await page.getByRole('button', { name: '원근 보정 실행' }).click();
  await expect(page.locator('#file-meta')).not.toContainText('1240 × 1754');
  const size = await page.locator('#doc-canvas').evaluate((el: HTMLCanvasElement) => [el.width, el.height]);

  await page.locator('#tab-btn-filters').click();
  await page.locator('#filter-grayscale').check();
  await page.locator('#btn-apply-filters').click();
  await expect(page.locator('#progress')).toBeHidden();
  expect(await page.locator('#doc-canvas').evaluate((el: HTMLCanvasElement) => [el.width, el.height])).toEqual(size);
});

test.describe('on a phone', () => {
  test.use({ hasTouch: true, viewport: { width: 360, height: 740 } });

  test('fits the workspace and takes a finger for corners and boxes', async ({ page }) => {
    await openSample(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
    expect((await rectOf(page, '#doc-canvas')).width).toBeGreaterThan(200);
    await expectOverlayOnPage(page);

    const cdp = await page.context().newCDPSession(page);
    const drag = async (from: { x: number; y: number }, by: { x: number; y: number }) => {
      const at = (step: number) => [{ x: from.x + (by.x * step) / 4, y: from.y + (by.y * step) / 4 }];
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(0) });
      for (let step = 1; step <= 4; step += 1) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(step) });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    };

    await page.locator('#tool-warp').click();
    const pin = await rectOf(page, '.warp-pin');
    await drag({ x: pin.x + pin.width / 2, y: pin.y + pin.height / 2 }, { x: 40, y: 30 });
    const moved = await rectOf(page, '.warp-pin');
    expect(Math.abs(moved.x - pin.x - 40)).toBeLessThan(2);
    expect(Math.abs(moved.y - pin.y - 30)).toBeLessThan(2);

    await page.locator('#tool-roi').click();
    const canvas = await rectOf(page, '#doc-canvas');
    await drag({ x: canvas.x + 30, y: canvas.y + 120 }, { x: 90, y: 40 });
    await expect(page.locator('#roi-table tbody tr')).toHaveCount(5);
  });
});
