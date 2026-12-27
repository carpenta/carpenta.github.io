import { fileURLToPath } from 'node:url';
import { expect, test, type Page } from '@playwright/test';
import { createAgentServer, listen, loadPage } from '../agent/server.ts';
import { demoStatus } from '../src/demo.ts';
import type { Status } from '../src/status.ts';

const verdict = (page: Page) => page.locator('#verdict');
const unit = (page: Page, name: string) => page.locator('.unit', { has: page.locator('.name', { hasText: new RegExp(`^${name}$`) }) });
const sideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

test('the demo starts fine and says it is a demo', async ({ page }) => {
  const [outside, complaints]: string[][] = [[], []];
  page.on('request', (request) => { if (new URL(request.url()).origin !== 'http://127.0.0.1:4179') outside.push(request.url()); });
  page.on('console', (message) => { if (['error', 'warning'].includes(message.type())) complaints.push(message.text()); });
  page.on('pageerror', (error) => complaints.push(error.message));

  await page.goto('/');
  await expect(verdict(page)).toHaveText('모두 잘 돌고 있습니다');
  await expect(page.getByRole('heading', { name: '체험판입니다' })).toBeVisible();
  await expect(page.locator('#machine .unit')).toHaveCount(5);
  await expect(page.locator('#services .unit')).toHaveCount(7);
  await page.getByRole('button', { name: '디스크 채우기' }).click();
  await expect(verdict(page)).toHaveText('한 가지를 봐 주세요');

  expect(outside).toEqual([]);
  expect(complaints).toEqual([]);
  expect(await page.evaluate(async () => [localStorage.length, sessionStorage.length, document.cookie, (await indexedDB.databases()).length])).toEqual([0, 0, '', 0]);
});

test('a fault is named at the top, leads to its unit, and clears', async ({ page }) => {
  await page.goto('/');
  const fault = page.getByRole('button', { name: '컨테이너 멈추기' });
  await fault.click();
  await expect(fault).toHaveAttribute('aria-pressed', 'true');
  const web = unit(page, 'web');
  await expect(web.locator('.flag')).toHaveText('확인 필요');
  await expect(web.locator('.reading')).toHaveText('멈춤');
  // Trouble in one unit colours that unit only.
  const colour = (name: string) => unit(page, name).locator('.reading').evaluate((node) => getComputedStyle(node).color);
  expect(await colour('web')).not.toBe(await colour('database'));

  await page.getByRole('button', { name: /^web 오류로 멈췄습니다/ }).click();
  await expect(web.getByRole('button')).toHaveAttribute('aria-expanded', 'true');
  await expect(web.getByRole('button')).toBeFocused();
  await expect(web.locator('.note')).toBeInViewport();

  await fault.click();
  await expect(verdict(page)).toHaveText('모두 잘 돌고 있습니다');
  await expect(page.locator('#problems button')).toHaveCount(0);
  await expect(web.getByRole('button')).toHaveAttribute('aria-expanded', 'true');
});

test('a drawer opens and closes from the keyboard, and hides what is inside while closed', async ({ page }) => {
  await page.goto('/');
  const cpu = unit(page, 'CPU');
  const face = cpu.getByRole('button');
  await expect(cpu.locator('.tray')).toHaveJSProperty('inert', true);
  await face.focus();
  await page.keyboard.press('Enter');
  await expect(face).toHaveAttribute('aria-expanded', 'true');
  await expect(cpu.getByText('한 시간 평균')).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(cpu.locator('.tray')).toHaveJSProperty('inert', true);
});

for (const width of [360, 768, 1280]) {
  test(`fits ${width}px with everything broken and open, and links back to the site`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    await expect(page.locator('a[href="../../"]')).toBeVisible();
    for (const button of await page.locator('#faults button').all()) await button.click();
    for (const face of await page.locator('.face').all()) await face.click();
    await expect(verdict(page)).toHaveText('세 가지를 봐 주세요');
    expect(await sideways(page)).toBe(0);
    // The reading is never pushed out of its unit.
    const spilt = await page.locator('.unit').evaluateAll((units) => units.filter((item) => {
      const [edge, reading] = [item.getBoundingClientRect(), item.querySelector('.reading')?.getBoundingClientRect()];
      return !reading || reading.right > edge.right || reading.left < edge.left;
    }).length);
    expect(spilt).toBe(0);
    // The fronts of a rack line up on both sides, however long a reading is.
    for (const rack of ['#machine', '#services']) {
      const edges = await page.locator(`${rack} .face .front`).evaluateAll((fronts) => fronts.map((front) => {
        const { left, right } = front.getBoundingClientRect();
        return `${left.toFixed(1)} ${right.toFixed(1)}`;
      }));
      expect(new Set(edges).size, rack).toBe(1);
    }
  });
}

test.describe('on the Mac itself', () => {
  let status: Status;
  let address = '';
  let server: ReturnType<typeof createAgentServer>;
  test.beforeEach(async () => {
    status = demoStatus(new Date());
    const files = loadPage(fileURLToPath(new URL('../dist', import.meta.url)));
    server = createAgentServer({ files, status: () => status, allowedHosts: [] });
    address = `http://127.0.0.1:${await listen(server, 0)}/`;
  });
  test.afterEach(() => {
    server.close();
    server.closeAllConnections();
  });

  test('shows its numbers without the demo, and keeps up', async ({ page }) => {
    status.host.name = '서재 맥 미니';
    await page.clock.install();
    await page.goto(address);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('서재 맥 미니');
    await expect(page.locator('.demo')).toBeHidden();
    await expect(page.locator('.back')).toBeHidden();

    status = { ...demoStatus(new Date(), new Set(['program'])), takenAt: new Date(Date.now() + 5_000).toISOString() };
    await page.clock.runFor(6_000);
    await expect(verdict(page)).toHaveText('한 가지를 봐 주세요');
  });

  test('treats a name from the Mac as text', async ({ page }) => {
    const name = '<img src=x onerror="document.title=1">';
    status.docker.containers = [{ name, state: 'running', health: 'none', exitCode: null, cpuPct: 1, memBytes: 1 }];
    await page.goto(address);
    await expect(page.locator('#services .name').first()).toHaveText(name);
    expect(await page.locator('img').count()).toBe(0);
    expect(await sideways(page)).toBe(0);
  });

  test('puts the lights out when the news stops, and says since when', async ({ page }) => {
    await page.clock.install();
    await page.goto(address);
    await expect(verdict(page)).toHaveText('모두 잘 돌고 있습니다');
    // The agent still answers, but with the same old measurement.
    for (let round = 0; round < 8; round += 1) await page.clock.runFor(5_000).then(() => page.waitForTimeout(50));
    await expect(verdict(page)).toHaveText('맥 미니에서 소식이 없습니다');
    await expect(page.locator('#unread')).toContainText('마지막으로 들었습니다');
    await expect(page.locator('body')).toHaveClass(/silent/);

    status = demoStatus(new Date(Date.now() + 60_000));
    await page.clock.runFor(6_000);
    await expect(verdict(page)).toHaveText('모두 잘 돌고 있습니다');
    await expect(page.locator('body')).not.toHaveClass(/silent/);
  });
});
