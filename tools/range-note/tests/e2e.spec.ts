import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

const SESSION = 'range-note:session:v2';
const HISTORY = 'range-note:history:v2';
const CUES = 'range-note:cues:v1';
const ROUTINES_KEY = 'range-note:routines:v1';

// Any console error or uncaught exception (CSP violations are reported as console errors) fails the test.
test.beforeEach(async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('pageerror', (error) => errors.push(error.message));
  (testInfo as unknown as { pageErrors: string[] }).pageErrors = errors;
});

test.afterEach(async ({}, testInfo) => {
  expect((testInfo as unknown as { pageErrors: string[] }).pageErrors).toEqual([]);
});

const pad = (n: number) => String(n).padStart(2, '0');
const today = () => {
  const d = new Date();
  return { iso: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, d };
};
const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

/** A finished session as the app stores it, on the given day of this month (or a date) at 17:00. */
function done(id: string, date: string, blocks: { club: string; balls: number; left?: number; center?: number; right?: number }[], extra: Record<string, unknown> = {}) {
  const [y, m, d] = date.split('-').map(Number);
  const startedAt = new Date(y, m - 1, d, 17, 0).getTime();
  return {
    version: 1, id, date, place: '인도어 연습장', startedAt, lastBallAt: startedAt + 3_600_000, endedAt: startedAt + 3_600_000,
    blocks: blocks.map((b) => ({ left: 0, center: 0, right: 0, ...b })), feel: '', stuck: '', next: '', cue: '', ...extra,
  };
}

/** Writes stored values, then loads the page on them. */
async function seed(page: Page, values: Record<string, unknown>) {
  await page.goto('/');
  await page.evaluate((entries) => { for (const [k, v] of entries) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); }, Object.entries(values));
  await page.reload();
}

/** Opens with nothing saved and starts on a club. */
async function start(page: Page, club = '7번 아이언') {
  await page.goto('/');
  await page.locator('#start-clubs').getByRole('button', { name: club, exact: true }).click();
  await expect(page.locator('#dock')).toBeVisible();
}

const add10 = (page: Page) => page.getByRole('button', { name: '공 10개 더하기' }).click();
const add1 = (page: Page) => page.getByRole('button', { name: '공 1개 더하기' }).click();
const check = (page: Page, side: 'left' | 'center' | 'right') => page.locator(`#dir-${side}`).click();
const count = (page: Page) => page.locator('#count');

async function switchTo(page: Page, club: string) {
  await page.locator('#club-btn').click();
  await page.locator('#club-grid').getByRole('button', { name: club, exact: true }).click();
  await expect(page.locator('#club-sheet')).toBeHidden();
  await expect(page.locator('#club-name')).toHaveText(club);
}

async function typeCount(page: Page, value: string) {
  await page.locator('#count-btn').click();
  await page.locator('#count-input').fill(value);
  await page.getByRole('button', { name: '확인' }).click();
}

const stored = (page: Page, key: string) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null'), key);
const tab = (page: Page, name: '연습' | '지난 연습' | '스윙 큐') => page.getByRole('tab', { name, exact: true });

test('opens on the start screen with nothing saved, writes nothing, and links back to the site', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#title')).toHaveText('Range Note');
  await expect(page.locator('#start-clubs button')).toHaveCount(14);
  await expect(page.locator('#dock')).toBeHidden();
  await expect(page.locator('#home-link')).toBeVisible();
  await expect(page.locator('#home-link')).toHaveAttribute('href', '../../');
  expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('range-note:')))).toEqual([]);
  // The bundled font, by its faces' status (document.fonts.check() is true even without the font).
  expect(await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].some((f) => f.family.replace(/["']/g, '') === 'Pretendard' && f.status === 'loaded');
  })).toBe(true);
});

test('counts balls by ten and one, checks directions, and keeps them over a reload', async ({ page }) => {
  await start(page);
  await add10(page);
  await add10(page);
  await add1(page);
  await check(page, 'center');
  await check(page, 'center');
  await check(page, 'left');
  await expect(count(page)).toHaveText('24');
  await expect(page.locator('#total')).toHaveText('24');
  await expect(page.locator('#blocks .dir .txt')).toHaveText('왼쪽 1 · 가운데 2 · 오른쪽 0');
  await page.reload();
  await expect(count(page)).toHaveText('24');
  expect((await stored(page, SESSION)).blocks).toEqual([{ club: '7i', balls: 24, left: 1, center: 2, right: 0, fat: 0, top: 0, shank: 0 }]);
});

test('undoes taps and club changes one by one', async ({ page }) => {
  await start(page);
  const undo = page.getByRole('button', { name: '되돌리기' });
  await expect(undo).toBeDisabled();
  await add10(page);
  await switchTo(page, '드라이버');
  await add10(page);
  await expect(page.locator('#blocks > li')).toHaveCount(2);
  await undo.click();
  await expect(count(page)).toHaveText('0');
  await undo.click();
  await expect(page.locator('#club-name')).toHaveText('7번 아이언');
  await expect(page.locator('#blocks > li')).toHaveCount(1);
  await undo.click();
  await expect(count(page)).toHaveText('0');
  await expect(undo).toBeDisabled();
});

test('replaces a club with no balls yet instead of keeping an empty row', async ({ page }) => {
  await start(page);
  await switchTo(page, '드라이버');
  await expect(page.locator('#blocks > li')).toHaveCount(1);
  expect((await stored(page, SESSION)).blocks.map((b: { club: string }) => b.club)).toEqual(['dr']);
});

test('takes a typed count, never below the balls whose direction was checked', async ({ page }) => {
  await start(page);
  await check(page, 'left');
  await check(page, 'right');
  await check(page, 'right');
  await typeCount(page, '2');
  await expect(page.locator('#count-hint')).toHaveText('방향을 센 공 3개보다 적게는 줄일 수 없어요.');
  await expect(page.locator('#count-sheet')).toBeVisible();
  await page.locator('#count-input').fill('120');
  await page.locator('#count-input').press('Enter');
  await expect(page.locator('#count-sheet')).toBeHidden();
  await expect(count(page)).toHaveText('120');
});

test('finishes with notes, keeps the cue, and copies the golf journal row', async ({ page }) => {
  await page.addInitScript(() => {
    const copied: string[] = [];
    (window as unknown as { copied: string[] }).copied = copied;
    if (navigator.clipboard) navigator.clipboard.writeText = async (text: string) => { copied.push(text); };
  });
  await start(page, '6번 아이언');
  await typeCount(page, '200');
  await switchTo(page, '드라이버');
  for (let i = 0; i < 9; i++) await add10(page);
  for (const side of ['center', 'left', 'center', 'right', 'right', 'center', 'left', 'center', 'right', 'center'] as const) await check(page, side);
  await expect(page.locator('#total')).toHaveText('300');

  await page.getByRole('button', { name: '마치기' }).click();
  const sheet = page.locator('#finish-sheet');
  await expect(sheet.locator('#finish-summary')).toHaveText('300구 · 6번 아이언 200 → 드라이버 100(가운데 5/10)');
  await sheet.locator('#f-start').fill('17:02');
  await sheet.locator('#f-end').fill('18:05');
  await sheet.getByLabel('몸의 느낌').fill('손목을 풀면서 스윙이 편해짐');
  await sheet.getByLabel('막힌 것').fill('드라이버 | 가운데로 안 감');
  await sheet.getByLabel('오늘 찾은 큐').fill('어드레스 견고히 → 힘 빼기 → 꼬임 → 어드레스로 복귀');
  await expect(sheet.locator('#f-keep-club')).toHaveAttribute('data-club', 'dr');
  await sheet.getByRole('button', { name: '저장하고 마치기' }).click();

  const { iso, d } = today();
  const row = `| ${iso} (${WEEKDAYS[d.getDay()]}) | 인도어 연습장 · 17:02~18:05 (1시간 3분) | 300구 · 6번 아이언 200 → 드라이버 100(가운데 5/10) | 손목을 풀면서 스윙이 편해짐 | 드라이버 \\| 가운데로 안 감 | — |`;
  const text = `${row}\n\n> 오늘 찾은 큐: 어드레스 견고히 → 힘 빼기 → 꼬임 → 어드레스로 복귀`;
  const detail = page.locator('#detail-sheet');
  await expect(detail).toBeVisible();
  await expect(detail.locator('#detail-export')).toHaveValue(text);
  await detail.getByRole('button', { name: '일지용 복사' }).click();
  await expect(page.locator('#toast')).toHaveText('복사했어요. 골프 일지 표에 붙여 넣으세요.');
  expect(await page.evaluate(() => (window as unknown as { copied: string[] }).copied)).toEqual([text]);
  await detail.getByRole('button', { name: '닫기' }).click();

  // Back on the start screen; the session is among past ones and its cue among the swing cues.
  await expect(page.locator('#start-clubs')).toBeVisible();
  expect(await stored(page, SESSION)).toBeNull();
  expect((await stored(page, HISTORY)).length).toBe(1);
  await tab(page, '지난 연습').click();
  await expect(page.locator('#history-list .item')).toHaveCount(1);
  await expect(page.locator('#month-stats')).toContainText('300구');
  await tab(page, '스윙 큐').click();
  await expect(page.locator('#cue-list > li')).toHaveCount(1);
  await expect(page.locator('#cue-list .steps li')).toHaveText(['어드레스 견고히', '힘 빼기', '꼬임', '어드레스로 복귀']);
});

test('keeps what was typed into the finish sheet when it is closed, also over a reload', async ({ page }) => {
  await start(page);
  await add10(page);
  await page.getByRole('button', { name: '마치기' }).click();
  await page.locator('#finish-sheet').getByLabel('몸의 느낌').fill('힘을 빼니 편함');
  await page.locator('#finish-sheet').getByRole('button', { name: '닫기' }).click();
  await page.reload();
  await page.getByRole('button', { name: '마치기' }).click();
  await expect(page.locator('#finish-sheet').getByLabel('몸의 느낌')).toHaveValue('힘을 빼니 편함');
});

test('will not save a session with no balls, and discards one after asking', async ({ page }) => {
  await start(page);
  await page.getByRole('button', { name: '마치기' }).click();
  await page.getByRole('button', { name: '저장하고 마치기' }).click();
  await expect(page.locator('#finish-error')).toHaveText('친 공이 없어 저장할 수 없어요. 기록 없이 끝내려면 버리기를 누르세요.');
  await page.locator('#finish-sheet').getByRole('button', { name: '닫기' }).click();
  await add10(page);
  await page.getByRole('button', { name: '마치기' }).click();
  page.once('dialog', (dialog) => {
    expect(dialog.message()).toBe('공 10개 기록을 지우고 이 연습을 버릴까요? 되돌릴 수 없어요.');
    void dialog.accept();
  });
  await page.getByRole('button', { name: '버리기' }).click();
  await expect(page.locator('#start-clubs')).toBeVisible();
  expect(await stored(page, SESSION)).toBeNull();
  expect(await stored(page, HISTORY)).toBeNull();
});

test('shows the cue for the club in hand, else the pinned one', async ({ page }) => {
  await page.goto('/');
  await tab(page, '스윙 큐').click();
  await page.getByRole('button', { name: '큐 추가' }).click();
  await page.locator('#c-title').fill('리듬');
  await page.locator('#c-steps').fill('하나에 백스윙\n둘에 임팩트');
  await page.locator('#cue-save').click();
  // The first common cue is pinned, so it shows on the practice screen.
  // Pinned once, on its 고정 button (the critique: a 고정됨 tag beside the pressed button said it twice); the tag names the club.
  await expect(page.locator('#cue-list .tag')).toHaveText('공통');
  await expect(page.locator('#cue-list').getByRole('button', { name: '고정' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: '큐 추가' }).click();
  await page.locator('#c-club').click();
  await page.locator('#club-grid').getByRole('button', { name: '드라이버', exact: true }).click();
  await expect(page.locator('#c-club')).toHaveAttribute('data-club', 'dr');
  await page.locator('#c-steps').fill('어드레스 견고히 -> 힘 빼기');
  await page.locator('#cue-save').click();
  await expect(page.locator('#cue-list > li')).toHaveCount(2);

  await tab(page, '연습').click();
  await expect(page.locator('#cue-now .title')).toHaveText('리듬');
  await page.locator('#start-clubs').getByRole('button', { name: '드라이버', exact: true }).click();
  await expect(page.locator('#cue-now .title')).toHaveText('드라이버 큐');
  await expect(page.locator('#cue-now .steps li')).toHaveText(['어드레스 견고히', '힘 빼기']);
  await add10(page);
  await switchTo(page, '7번 아이언');
  await expect(page.locator('#cue-now .title')).toHaveText('리듬');
});

test('backs up to a file and adds it on another device without replacing anything', async ({ page, browser }) => {
  const { iso } = today();
  await seed(page, { [HISTORY]: [done('a', iso, [{ club: 'dr', balls: 50, center: 3, left: 1 }])], [CUES]: [{ id: 'c1', title: '리듬', steps: ['천천히'], club: '', pinned: true, date: iso }] });
  await page.getByRole('button', { name: '메뉴' }).click();
  await expect(page.locator('#backup-status')).toContainText('마지막 백업: 없음');
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: '파일로 저장' }).click()]);
  expect(download.suggestedFilename()).toBe(`range-note-backup-${iso}.json`);
  const file = readFileSync((await download.path())!, 'utf8');
  // File version 3 since v8 (with the routines made on the phone); the session seeded as record version 1 goes back as 2.
  expect(JSON.parse(file)).toMatchObject({ app: 'range-note', version: 3, history: [{ id: 'a', version: 2, notes: [] }], cues: [{ id: 'c1' }], routines: [] });
  await expect(page.locator('#backup-status')).toContainText(`마지막 백업: ${iso}`);

  const other = await browser.newContext();
  const phone = await other.newPage();
  await phone.goto('/');
  await phone.getByRole('button', { name: '메뉴' }).click();
  await phone.locator('#backup-file').setInputFiles({ name: 'backup.json', mimeType: 'application/json', buffer: Buffer.from(file) });
  await expect(phone.locator('#toast')).toHaveText('지난 연습 1개, 스윙 큐 1개를 더했어요.');
  await phone.locator('#backup-file').setInputFiles({ name: 'backup.json', mimeType: 'application/json', buffer: Buffer.from(file) });
  await expect(phone.locator('#toast')).toHaveText('새로 더할 기록이 없어요.');
  await phone.locator('#backup-file').setInputFiles({ name: 'other.json', mimeType: 'application/json', buffer: Buffer.from('{"app":"other"}') });
  await expect(phone.locator('#toast')).toHaveText('연습장 노트 백업 파일이 아니에요.');
  await phone.locator('#menu-sheet').getByRole('button', { name: '닫기' }).click();
  await phone.getByRole('tab', { name: '지난 연습' }).click();
  await expect(phone.locator('#history-list .item')).toHaveCount(1);
  await other.close();
});

test('copies an unreadable stored value aside and starts clean', async ({ page }) => {
  await seed(page, { [SESSION]: '{broken' });
  await expect(page.locator('#view-practice .notice').first()).toContainText('저장된 진행 중인 연습을 읽을 수 없어 따로 옮겨 두었어요.');
  await expect(page.locator('#start-clubs')).toBeVisible();
  expect(await page.evaluate(() => Object.entries(localStorage).filter(([k]) => k.startsWith('range-note:corrupt:')).map(([, v]) => v))).toEqual(['{broken']);
  await page.getByRole('button', { name: '확인' }).click();
  await expect(page.locator('#view-practice .notice')).toHaveCount(0);
});

test('follows a save made in another tab', async ({ page, context }) => {
  await start(page);
  const second = await context.newPage();
  await second.goto('/');
  await expect(second.locator('#count')).toHaveText('0');
  await add10(page);
  await expect(second.locator('#count')).toHaveText('10');
  await second.close();
});

test('offers to finish a session left open on an earlier day', async ({ page }) => {
  const open = { ...done('old', '2026-01-01', [{ club: 'dr', balls: 30 }]), endedAt: null };
  await seed(page, { [SESSION]: open });
  await expect(page.locator('#stale')).toContainText('1월 1일 (목)에 시작한 연습이 아직 열려 있어요.');
  await expect(page.locator('#subtitle')).toHaveText('1월 1일 (목) 17:00 시작');
  await page.locator('#stale').getByRole('button', { name: '마치기' }).click();
  await expect(page.locator('#finish-sheet')).toBeVisible();
  await expect(page.locator('#f-start')).toHaveValue('17:00');
  await expect(page.locator('#f-end')).toHaveValue('18:00');
});

test('sums the month and the clubs on 지난 연습, and deletes a session after asking', async ({ page }) => {
  const { iso } = today();
  const month = iso.slice(0, 7);
  await seed(page, { [HISTORY]: [
    done('b', `${month}-02`, [{ club: '7i', balls: 100 }, { club: 'dr', balls: 40, center: 4, right: 2 }]),
    done('a', `${month}-01`, [{ club: '7i', balls: 150 }]),
  ] });
  await tab(page, '지난 연습').click();
  await expect(page.locator('#month-stats')).toHaveText(/연습2번공290구시간2시간/);
  await expect(page.locator('#club-bars li')).toHaveText(['7번 아이언250', '드라이버40']);
  await page.locator('#history-list .item').first().click();
  await expect(page.locator('#detail-export')).toHaveValue(/드라이버 40\(가운데 4\/6\)/);
  page.once('dialog', (dialog) => void dialog.accept());
  await page.getByRole('button', { name: '이 연습 지우기' }).click();
  await expect(page.locator('#history-list .item')).toHaveCount(1);
  expect((await stored(page, HISTORY)).map((s: { id: string }) => s.id)).toEqual(['a']);
});

test('makes no request outside the page, keeps its CSP, and opens offline after the first visit', async ({ page, context, baseURL }) => {
  const outside: string[] = [];
  page.on('request', (request) => { if (!request.url().startsWith(baseURL!)) outside.push(request.url()); });
  await page.goto('/');
  await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveAttribute('content', /connect-src 'none'/);
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('#start-clubs button')).toHaveCount(14);
  await page.locator('#start-clubs').getByRole('button', { name: '드라이버', exact: true }).click();
  await add10(page);
  await expect(count(page)).toHaveText('10');
  await context.setOffline(false);
  expect(outside).toEqual([]);
});

for (const size of [{ width: 360, height: 640 }, { width: 375, height: 553 }, { width: 390, height: 844 }]) {
  test(`fits a ${size.width}×${size.height} phone: no sideways scroll, the counters whole and on screen`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto('/');
    // The page and the view that scrolls (#views): a view wider than the screen scrolls sideways inside it, which the
    // page's own width does not show (until v7 WebKit sized the start screen's place field by its font, 430px wide).
    const sideways = () => page.evaluate(() => Math.max(...[document.documentElement, document.getElementById('views')!].map((el) => el.scrollWidth - el.clientWidth)));
    expect(await sideways()).toBe(0);
    // No club name spills out of its button.
    expect(await page.locator('#start-clubs button').evaluateAll((buttons) => buttons.filter((b) => b.scrollWidth > b.clientWidth).map((b) => b.textContent))).toEqual([]);
    await page.locator('#start-clubs').getByRole('button', { name: '7번 아이언', exact: true }).click();
    await add10(page);
    await check(page, 'center');
    await switchTo(page, '드라이버');
    await check(page, 'right');
    expect(await sideways()).toBe(0);
    const boxes = await page.locator('#dock button, .tabbar button').evaluateAll((buttons) => buttons.map((b) => {
      const r = b.getBoundingClientRect();
      return { id: b.id || b.textContent, top: r.top, bottom: r.bottom, left: r.left, right: r.right, height: r.height, overflow: b.scrollWidth > b.clientWidth };
    }));
    for (const box of boxes) {
      expect(box.top, `${box.id} on screen`).toBeGreaterThanOrEqual(0);
      expect(box.bottom, `${box.id} on screen`).toBeLessThanOrEqual(size.height + 0.5);
      expect(box.left).toBeGreaterThanOrEqual(0);
      expect(box.right).toBeLessThanOrEqual(size.width + 0.5);
      expect(box.height, `${box.id} is a 44px target`).toBeGreaterThanOrEqual(44);
      expect(box.overflow, `${box.id} text fits`).toBe(false);
    }
    // The record above the dock keeps room to read.
    expect(await page.locator('#views').evaluate((el) => el.clientHeight)).toBeGreaterThanOrEqual(150);
    // Fields are 16px or more, so iOS does not zoom into them.
    await page.getByRole('button', { name: '마치기' }).click();
    const sizes = await page.locator('#finish-sheet input, #finish-sheet textarea, #finish-sheet select').evaluateAll((els) => els.filter((el) => (el as HTMLElement).offsetParent).map((el) => parseFloat(getComputedStyle(el).fontSize)));
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(16);
  });
}

// ---------- v2: Fairway Note's glass (its v39–v54), measured as Fairway Note measures it ----------

/**
 * What one screen shows, by the system's measures (Fairway Note's styleInventory): background colours as sRGB bytes
 * (anything see-through listed apart), radii per corner, shadows by shape, type sizes of text, controls filled with
 * solid lime, and glows. An element wholly under an open modal dialog and not in it is covered, so it is not counted.
 */
function styleInventory() {
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  const bytes = (c: string) => {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = '#000';
    ctx.fillStyle = c;
    ctx.fillRect(0, 0, 1, 1);
    return [...ctx.getImageData(0, 0, 1, 1).data];
  };
  const probe = document.createElement('i');
  probe.style.background = 'var(--lime)';
  document.body.append(probe);
  const limeKey = bytes(getComputedStyle(probe).backgroundColor).join(' ');
  probe.remove();
  const modal = [...document.querySelectorAll('dialog[open]')].find((d) => d.matches(':modal'));
  const cover = modal?.getBoundingClientRect();
  const seen = { background: new Map<string, string[]>(), radius: new Map<string, string[]>(), shadow: new Map<string, string[]>(), fontSize: new Map<string, string[]>() };
  const add = (m: Map<string, string[]>, k: string, d: string) => m.set(k, [...(m.get(k) ?? []), d]);
  const desc = (el: Element) => el.tagName.toLowerCase() + (el.id ? `#${el.id}` : '') + (el.classList.length ? `.${[...el.classList].slice(0, 2).join('.')}` : '');
  const limeOn: string[] = [];
  const glows: string[] = [];
  for (const control of document.querySelectorAll('button, a[href], [role="tab"], label')) {
    const box = control.getBoundingClientRect();
    if (!box.width || !box.height || !(control as HTMLElement).checkVisibility?.()) continue;
    const parts = [getComputedStyle(control), getComputedStyle(control, '::before'), getComputedStyle(control, '::after')];
    if (parts.some((s, k) => bytes(s.backgroundColor).join(' ') === limeKey && (k === 0 || parseFloat(s.width) * parseFloat(s.height) >= (box.width * box.height) / 2))) limeOn.push(desc(control));
  }
  for (const el of document.querySelectorAll('body *')) {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none' || Number(cs.opacity) === 0) continue;
    if (el.closest('[hidden], svg, dialog:not([open])')) continue;
    if (modal && cover && !modal.contains(el) && r.left >= cover.left - 0.5 && r.right <= cover.right + 0.5 && r.top >= cover.top - 0.5 && r.bottom <= cover.bottom + 0.5) continue;
    const d = desc(el);
    if ([...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim())) add(seen.fontSize, cs.fontSize, d);
    if (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent') {
      const [r8, g8, b8, a8] = bytes(cs.backgroundColor);
      if (a8 > 0) add(seen.background, `rgb(${r8} ${g8} ${b8}${a8 < 255 ? ` / ${(a8 / 255).toFixed(2)}` : ''})`, d);
    }
    for (const corner of [cs.borderTopLeftRadius, cs.borderTopRightRadius, cs.borderBottomRightRadius, cs.borderBottomLeftRadius]) {
      if (corner !== '0px') add(seen.radius, corner, d);
    }
    if (cs.boxShadow !== 'none') {
      const shape = cs.boxShadow.replace(/(rgba?|color|oklab|oklch|lab|lch|hsla?)\([^)]*\)/g, 'c');
      add(seen.shadow, shape, d);
      if (/c 0px 0px (?!0px)\d+px/.test(shape)) glows.push(d);
    }
  }
  const list = (m: Map<string, string[]>) => [...m.entries()].map(([v, l]) => `${v} (${[...new Set(l)].slice(0, 3).join(' ')})`);
  return { background: list(seen.background), radius: list(seen.radius), shadow: list(seen.shadow), fontSize: list(seen.fontSize), limeOn: [...new Set(limeOn)], glows: [...new Set(glows)] };
}

/**
 * Every visible word's contrast on what is really under it: the painted range (the lightest spot under the word, read
 * from the canvas in 4px blocks, as the glass's blur would soften it), then each see-through layer above it (the veil,
 * a panel's glass, a sheet's backdrop and glass, a control's tint), then the word's own colour. Text shadows are left
 * out, so the check is stricter than the screen. Disabled controls are exempt (WCAG 1.4.3).
 */
function contrastFaults() {
  const one = document.createElement('canvas');
  one.width = 1;
  one.height = 1;
  const c1 = one.getContext('2d', { willReadFrequently: true })!;
  const rgba = (c: string): number[] => {
    c1.clearRect(0, 0, 1, 1);
    c1.fillStyle = '#000';
    c1.fillStyle = c;
    c1.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = c1.getImageData(0, 0, 1, 1).data;
    return [r, g, b, a / 255];
  };
  const over = (top: number[], under: number[]) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3])).concat(1);
  const lum = (c: number[]) => {
    const [r, g, b] = c.slice(0, 3).map((v) => { const s = v / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a: number[], b: number[]) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const ground = document.getElementById('ground') as HTMLCanvasElement;
  const g = ground.getContext('2d')!;
  // The distance boards' canvas, where it shows (a session's 연습), is laid over the range as the screen lays it.
  const marks = document.getElementById('marks') as HTMLCanvasElement | null;
  const m = marks?.checkVisibility() && marks.width === ground.width ? marks.getContext('2d')! : null;
  const sx = ground.width / innerWidth;
  const sy = ground.height / innerHeight;
  const lightest = (r: DOMRect): number[] => {
    const x = Math.max(0, Math.floor(r.left * sx));
    const y = Math.max(0, Math.floor(r.top * sy));
    const w = Math.max(1, Math.min(ground.width - x, Math.ceil(r.width * sx)));
    const h = Math.max(1, Math.min(ground.height - y, Math.ceil(r.height * sy)));
    const data = g.getImageData(x, y, w, h).data;
    if (m) {
      const top = m.getImageData(x, y, w, h).data;
      for (let i = 0; i < data.length; i += 4) {
        const a = top[i + 3] / 255;
        for (let k = 0; k < 3; k++) data[i + k] = top[i + k] * a + data[i + k] * (1 - a);
      }
    }
    const step = Math.max(1, Math.round(4 * sx));
    let best = [0, 0, 0, 1];
    let bestL = -1;
    for (let by = 0; by < h; by += step) {
      for (let bx = 0; bx < w; bx += step) {
        const sum = [0, 0, 0];
        let n = 0;
        for (let yy = by; yy < Math.min(h, by + step); yy++) {
          for (let xx = bx; xx < Math.min(w, bx + step); xx++) {
            const i = (yy * w + xx) * 4;
            sum[0] += data[i]; sum[1] += data[i + 1]; sum[2] += data[i + 2]; n++;
          }
        }
        const avg = [sum[0] / n, sum[1] / n, sum[2] / n, 1];
        const l = lum(avg);
        if (l > bestL) { bestL = l; best = avg; }
      }
    }
    return best;
  };
  const firstStop = (image: string) => /(rgba?\([^)]*\)|#[0-9a-f]{3,8}|color\([^)]*\))/i.exec(image)?.[1];
  const modal = [...document.querySelectorAll('dialog[open]')].find((d) => d.matches(':modal'));
  const faults: string[] = [];
  for (const el of document.querySelectorAll('body *')) {
    if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim())) continue;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || r.bottom <= 0 || r.top >= innerHeight) continue;
    if (!(el as HTMLElement).checkVisibility?.({ checkOpacity: true, checkVisibilityCSS: true })) continue;
    if (el.closest('[hidden], svg, :disabled, dialog:not([open])')) continue;
    if (modal && !modal.contains(el)) continue;
    const layers: number[][] = [];
    for (let node: Element | null = el; node; node = node.parentElement) {
      const cs = getComputedStyle(node);
      const bg = rgba(cs.backgroundColor);
      if (bg[3] > 0) layers.push(bg);
      else if (cs.backgroundImage !== 'none' && firstStop(cs.backgroundImage)) layers.push(rgba(firstStop(cs.backgroundImage)!));
      if (node === modal) {
        layers.push(rgba(getComputedStyle(node, '::backdrop').backgroundColor));
        break;
      }
    }
    let under = lightest(r);
    for (const layer of layers.reverse()) under = over(layer, under);
    const cs = getComputedStyle(el);
    const ink = over(rgba(cs.color), under);
    const size = parseFloat(cs.fontSize);
    const large = size >= 24 || (size >= 18.66 && Number(cs.fontWeight) >= 700);
    const min = large ? 3 : 4.5;
    const got = ratio(ink, under);
    if (got < min) faults.push(`${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}.${[...el.classList].join('.')} "${el.textContent!.trim().slice(0, 20)}" ${got.toFixed(2)}:1 < ${min}`);
  }
  return faults;
}

const DESIGN_SEED = () => {
  const { iso } = today();
  const month = iso.slice(0, 7);
  const [y, m, d] = iso.split('-').map(Number);
  const startedAt = new Date(y, m - 1, d, 10, 0).getTime();
  return {
    [SESSION]: { version: 2, id: 'now', date: iso, place: '인도어 연습장', startedAt, lastBallAt: startedAt + 2_520_000, endedAt: null, feel: '', stuck: '', next: '', cue: '',
      routine: null,
      // A goal (v9): the 7-iron's mishits, 2 in 30, under its 10%.
      goal: { kind: 'miss', club: '7i', target: 10 },
      notes: [{ kind: 'fix', text: '드라이버가 오른쪽으로 밀림', club: 'dr', at: startedAt + 600_000 }, { kind: 'feel', text: '손목을 풀었더니 편함', club: '7i', at: startedAt + 1_800_000 }],
      blocks: [{ club: 'dr', balls: 20, left: 4, center: 9, right: 3, fat: 0, top: 1, shank: 0 }, { club: '7i', balls: 30, left: 3, center: 12, right: 5, fat: 2, top: 0, shank: 0 }] },
    [HISTORY]: [
      done('b', `${month}-02`, [{ club: '7i', balls: 60, left: 6, center: 20, right: 8 }, { club: 'pw', balls: 40 }], { feel: '허리 뻐근함', stuck: '드라이버 슬라이스', next: '7번 아이언 정타 50개', cue: '어드레스 견고히 → 힘 빼기' }),
      // The 7-iron in both past sessions (v9), so 지난 연습 shows its trend.
      done('a', `${month}-01`, [{ club: '7i', balls: 50, left: 5, center: 15, right: 10 }]),
    ],
    [CUES]: [
      { id: 'c1', title: '아이언 정타', steps: ['어드레스 견고히', '힘 빼기', '꼬임 만들기'], club: '7i', pinned: false, date: `${month}-02` },
      { id: 'c2', title: '드라이버 리듬', steps: ['백스윙 천천히', '피니시까지 돌기'], club: '', pinned: true, date: `${month}-01` },
    ],
  };
};

/** The screens measured, in order, each reached from the one before it. */
const DESIGN_SCREENS: [string, (page: Page) => Promise<unknown>][] = [
  ['시작', (page) => page.goto('/')],
  // A routine (v5): the presets' sheet over the start, a step under way, and the sheet at its end.
  ['루틴 고르기', (page) => page.getByRole('button', { name: '루틴으로 시작' }).click()],
  // A routine made on the phone (v8): the editor over the picker, two steps.
  ['루틴 만들기', async (page) => { await page.locator('#routine-new').click(); await page.locator('#r-add-step').click(); }],
  ['루틴 중', async (page) => { await page.keyboard.press('Escape'); await page.locator('#routine-sheet .routine').first().click(); await add10(page); }],
  ['단계 끝', (page) => add10(page)],
  // The virtual nine holes (v10): a fresh page, the round begun and a shot played.
  ['실전 중', async (page) => { await page.evaluate(() => localStorage.clear()); await page.goto('/'); await page.locator('#round-open').click(); await page.locator('#dir-center').click(); }],
  ['연습 중', (page) => seed(page, DESIGN_SEED())],
  // A mishit pattern (v12): six more 뒤땅 on the 7-iron's row, 8 of 36.
  ['실수 패턴', async (page) => { for (let i = 0; i < 6; i++) await page.locator('#miss-fat').click(); }],
  ['클럽 바꾸기', (page) => page.locator('#club-btn').click()],
  ['공 수 고치기', async (page) => { await page.keyboard.press('Escape'); await page.locator('#count-btn').click(); }],
  ['메모', async (page) => { await page.keyboard.press('Escape'); await page.getByRole('button', { name: '고칠 점', exact: true }).click(); }],
  ['목표', async (page) => { await page.keyboard.press('Escape'); await page.locator('#goal-open').click(); }],
  // The tempo (v11): its sheet, then its strip while it repeats.
  ['템포', async (page) => { await page.keyboard.press('Escape'); await page.locator('#tempo-open').click(); }],
  ['템포 중', (page) => page.locator('#tempo-start').click()],
  ['마치기', async (page) => { await page.keyboard.press('Escape'); await page.getByRole('button', { name: '마치기' }).click(); }],
  ['지난 연습', async (page) => { await page.keyboard.press('Escape'); await tab(page, '지난 연습').click(); }],
  ['상세', (page) => page.locator('#history-list .item').first().click()],
  ['스윙 큐', async (page) => { await page.keyboard.press('Escape'); await tab(page, '스윙 큐').click(); }],
  ['메뉴', (page) => page.getByRole('button', { name: '메뉴' }).click()],
];

/** Fairway Note v39–v46's glass: map glass (64%, 70% pressed), the sheets' glass (82%), and white tints of at most 24%. */
const isGlass = (bg: string) => {
  const m = /^rgb\((\d+) (\d+) (\d+) \/ ([\d.]+)\)$/.exec(bg);
  if (!m) return false;
  const [r, g, b, a] = m.slice(1).map(Number);
  const near = (x: number, y: number) => Math.abs(x - y) <= 1;
  return (near(r, 10) && near(g, 24) && near(b, 16) && (a === 0.64 || a === 0.7)) || (near(r, 13) && near(g, 28) && near(b, 20) && a === 0.82) || (r === 255 && g === 255 && b === 255 && a <= 0.24);
};
/** A shadow's layers: the glass drop, the 1px edges (lime or the panels' white hairline, inset or out), the ring's glow. */
const SHADOW_LAYER = /^c (0px 6px 16px 0px|0px 0px 0px 1px( inset)?|0px 0px 10px 0px)$/;

const settle = (page: Page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));

for (const [width, height] of [[390, 844], [375, 553]] as const) {
  test.describe(`Fairway Note's system on a ${width}×${height} phone (v2)`, () => {
    test.use({ viewport: { width, height }, deviceScaleFactor: 2 });

    test('every screen keeps to six opaque grounds and glass, four radii, the glass shadows, five type sizes, no lime slab and one glow', async ({ page }) => {
      const over: string[] = [];
      for (const [name, go] of DESIGN_SCREENS) {
        await go(page);
        await settle(page);
        const found = await page.evaluate(styleInventory);
        const limit = (what: string, values: string[], max: number) => {
          if (values.length > max) over.push(`${name}: ${values.length} ${what} (≤ ${max}): ${values.join(' | ')}`);
        };
        limit('opaque backgrounds', found.background.filter((b) => !b.includes(' / ')), 6);
        const odd = found.background.filter((b) => b.includes(' / ')).map((b) => b.replace(/ \(.*$/, '')).filter((b) => !isGlass(b));
        if (odd.length) over.push(`${name}: see-through but not glass: ${odd.join(' | ')}`);
        limit('radii', found.radius, 4);
        const radii = found.radius.map((r) => r.replace(/ \(.*$/, '')).filter((r) => !['999px', '16px', '12px', '8px'].includes(r));
        if (radii.length) over.push(`${name}: radii off the scale: ${radii.join(' | ')}`);
        limit('shadows', found.shadow, 5);
        const layers = found.shadow.map((s) => s.replace(/ \(.*$/, '')).flatMap((s) => s.split(/, (?=c )/)).filter((l) => !SHADOW_LAYER.test(l));
        if (layers.length) over.push(`${name}: shadow layers off the system: ${layers.join(' | ')}`);
        limit('type sizes', found.fontSize, 5);
        if (found.limeOn.length) over.push(`${name}: lime slabs: ${found.limeOn.join(' ')}`);
        // The ring's glow is the one glow: it shows on 연습, and through a short sheet's backdrop it still does.
        const glowOk = name === '연습 중' ? JSON.stringify(found.glows) === '["div#ring.ring"]' : found.glows.every((g) => g === 'div#ring.ring');
        if (!glowOk) over.push(`${name}: glows ${JSON.stringify(found.glows)}, only the ring's allowed`);
      }
      expect(over).toEqual([]);
    });

    test('every word on every screen reads at 4.5:1, large words at 3:1, on the painted range and the glass over it', async ({ page }) => {
      const faults: string[] = [];
      for (const [name, go] of DESIGN_SCREENS) {
        await go(page);
        await settle(page);
        faults.push(...(await page.evaluate(contrastFaults)).map((f) => `${name}: ${f}`));
      }
      expect(faults).toEqual([]);
    });

    test('no screen scrolls sideways: the page, the view and an open sheet each as wide as the screen (v7)', async ({ page }) => {
      const spills: string[] = [];
      for (const [name, go] of DESIGN_SCREENS) {
        await go(page);
        await settle(page);
        spills.push(...(await page.evaluate(() => {
          const boxes = [document.documentElement, document.getElementById('views')!, ...document.querySelectorAll('dialog[open] .sheet-body')];
          return boxes.filter((el) => el.scrollWidth > el.clientWidth).map((el) => `${el.id || el.className || el.tagName} ${el.scrollWidth} > ${el.clientWidth}`);
        })).map((s) => `${name}: ${s}`));
      }
      expect(spills).toEqual([]);
    });
  });
}

test('paints the range under every screen: a canvas the size of the screen, turf with grain and stripes, dark enough for white words', async ({ page }) => {
  await page.goto('/');
  const ground = page.locator('#ground');
  await expect(ground).toHaveAttribute('aria-hidden', 'true');
  await expect.poll(() => ground.evaluate((c: HTMLCanvasElement) => c.dataset.painted)).toBe('true');
  const painted = await ground.evaluate((c: HTMLCanvasElement) => {
    const r = c.getBoundingClientRect();
    const g = c.getContext('2d')!;
    const lum = (d: Uint8ClampedArray, i: number) => 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
    let light = 0;
    for (let y = 0; y < 24; y++) {
      for (let x = 0; x < 24; x++) light += lum(g.getImageData(Math.floor(((x + 0.5) / 24) * c.width), Math.floor(((y + 0.5) / 24) * c.height), 1, 1).data, 0) / 255;
    }
    // Grain and mottling: a 64px patch in the middle is no flat fill.
    const patch = g.getImageData(Math.floor(c.width / 2 - 32 * (c.width / r.width)), Math.floor(c.height / 2), Math.round(64 * (c.width / r.width)), Math.round(64 * (c.width / r.width))).data;
    let sum = 0;
    let squares = 0;
    for (let i = 0; i < patch.length; i += 4) { const l = lum(patch, i); sum += l; squares += l * l; }
    const n = patch.length / 4;
    // Stripes across the range: down the middle, 4px rows averaged into bands, the light and dark bands a few levels apart.
    const column = g.getImageData(Math.floor(c.width * 0.3), Math.floor(c.height * 0.3), Math.round(40 * (c.width / r.width)), Math.floor(c.height * 0.5)).data;
    const rowWidth = Math.round(40 * (c.width / r.width));
    const rows: number[] = [];
    for (let y = 0; y < column.length / 4 / rowWidth; y++) {
      let s = 0;
      for (let x = 0; x < rowWidth; x++) s += lum(column, (y * rowWidth + x) * 4);
      rows.push(s / rowWidth);
    }
    // Under the bar, where its words stand on the painting with nothing between: 8px rows across the bar's height.
    const bar = document.querySelector('.top')!.getBoundingClientRect();
    const under = g.getImageData(0, 0, c.width, Math.round(bar.bottom * (c.width / r.width))).data;
    let barLight = 0;
    for (let i = 0; i < under.length; i += 4) barLight += lum(under, i) / 255;
    return {
      left: r.left, top: r.top, width: r.width - innerWidth, height: r.height - innerHeight, fixed: getComputedStyle(c).position, pixels: c.width / r.width,
      mean: light / 576, barMean: barLight / (under.length / 4), grain: Math.sqrt(squares / n - (sum / n) ** 2), bands: Math.max(...rows) - Math.min(...rows),
    };
  });
  // The whole screen: no gap at any edge (width and height are the canvas's less the screen's).
  expect(painted).toMatchObject({ left: 0, top: 0, width: 0, height: 0, fixed: 'fixed' });
  expect(painted.pixels).toBeGreaterThanOrEqual(1);
  // v2's ground is texture only (the greens stand on #marks, in the open strip), so it is checked as turf: grain in
  // a patch (a flat fill gives 0) and stripes down a column (a flat or blank canvas gives 0).
  expect(painted.grain).toBeGreaterThan(3);
  expect(painted.bands).toBeGreaterThan(6);
  // v4's sky lightened the painting as a whole (0.32 against v3's 0.24), so "dark enough for white words" is read where
  // words stand on it bare: under the bar, the sky's deepest part. Every word on the glass is the contrast test's.
  expect(painted.barMean).toBeLessThan(0.2);
  expect(painted.mean).toBeLessThan(0.4);
});

test('floats the counters and the island off the screen\'s edges, the ring centred on the screen', async ({ page }) => {
  await seed(page, DESIGN_SEED());
  const box = (selector: string) => page.locator(selector).evaluate((el) => { const r = el.getBoundingClientRect(); return { left: r.left, right: innerWidth - r.right, bottom: innerHeight - r.bottom, centre: r.left + r.width / 2 }; });
  const island = await box('.tabbar');
  expect(island.left).toBeGreaterThanOrEqual(12);
  expect(island.right).toBeGreaterThanOrEqual(12);
  expect(island.bottom).toBeGreaterThanOrEqual(8);
  const dock = await box('#dock');
  expect(dock.left).toBeGreaterThanOrEqual(12);
  expect(dock.right).toBeGreaterThanOrEqual(12);
  const half = await page.evaluate(() => innerWidth / 2);
  expect(Math.abs((await box('#ring')).centre - half)).toBeLessThanOrEqual(1);
});

test('turns every glass solid and puts out the glow when the phone asks for more contrast (Fairway Note v51)', async ({ page }) => {
  await page.emulateMedia({ contrast: 'more' });
  await seed(page, DESIGN_SEED());
  const looks = await page.evaluate(() => {
    const of = (selector: string) => {
      const cs = getComputedStyle(document.querySelector(selector)!);
      return { image: cs.backgroundImage, colour: cs.backgroundColor, blur: cs.backdropFilter || cs.getPropertyValue('-webkit-backdrop-filter'), shadow: cs.boxShadow };
    };
    return { card: of('#blocks'), dock: of('#dock'), island: of('.tabbar'), pill: of('.today'), ring: of('#ring') };
  });
  for (const part of [looks.card, looks.dock, looks.island]) {
    expect(part.image).toMatch(/^linear-gradient\(rgb\(\d+, \d+, \d+\), rgb\(\d+, \d+, \d+\)\)$/);
    expect(part.blur).toBe('none');
  }
  expect(looks.pill.colour).toMatch(/^rgb\(\d+, \d+, \d+\)$/);
  expect(looks.pill.blur).toBe('none');
  // No layer with offsets of 0 and a blur: the lime edge and the drop stay, the glow is gone.
  expect(looks.ring.shadow).not.toMatch(/\) 0px 0px [1-9]\d*px/);
});

test('shows the distance boards only where the range lies open: a session\'s 연습, not under the veil, and none half under a card', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const marks = page.locator('#marks');
  await expect(page.locator('#app')).toHaveClass(/veiled/);
  await expect(marks).toBeHidden();
  await seed(page, DESIGN_SEED());
  await expect(page.locator('#app')).not.toHaveClass(/veiled/);
  await expect(marks).toBeVisible();
  // The boards painted: where a pixel is opaque, it lies wholly above the day's pill and under the top bar.
  const boards = () => marks.evaluate((c: HTMLCanvasElement) => {
    const data = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
    const scale = c.width / innerWidth;
    let solid = 0;
    let top = Infinity;
    let bottom = -Infinity;
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] !== 255) continue;
      solid++;
      const y = Math.floor((i - 3) / 4 / c.width) / scale;
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
    return { width: c.width / scale, solid, top, bottom, bar: document.querySelector('.top')!.getBoundingClientRect().bottom, pill: document.querySelector('.today')!.getBoundingClientRect().top };
  });
  await expect.poll(async () => (await boards()).solid).toBeGreaterThan(0);
  const tall = await boards();
  expect(tall.top).toBeGreaterThan(tall.bar);
  expect(tall.bottom).toBeLessThan(tall.pill);
  // A short phone leaves no open strip worth a board: none is painted to peek between the pill and a card.
  await page.setViewportSize({ width: 375, height: 553 });
  await expect.poll(async () => { const b = await boards(); return b.width === 375 && b.solid === 0; }).toBe(true);
  await tab(page, '지난 연습').click();
  await expect(page.locator('#app')).toHaveClass(/veiled/);
  await expect(marks).toBeHidden();
});

// ---------- v3: notes while practising, what was felt and what to fix ----------

test('keeps what was felt and what to fix while practising, with the club and the time, into the past session and the journal copy', async ({ page }) => {
  await start(page, '7번 아이언');
  await add10(page);
  const sheet = page.locator('#note-sheet');
  await page.getByRole('button', { name: '느낀 점', exact: true }).click();
  await expect(sheet).toBeVisible();
  await expect(sheet.locator('#note-title')).toHaveText('느낀 점');
  await expect(sheet.locator('#note-hint')).toContainText('7번 아이언');
  await sheet.getByRole('button', { name: '저장' }).click();
  await expect(sheet.locator('#note-error')).toHaveText('한 글자 이상 적어 주세요.');
  await sheet.locator('#note-text').fill('손목을 풀었더니 편함');
  await sheet.getByRole('button', { name: '저장' }).click();
  await expect(sheet).toBeHidden();

  await switchTo(page, '드라이버');
  await add10(page);
  await page.getByRole('button', { name: '고칠 점', exact: true }).click();
  await sheet.locator('#note-text').fill('오른쪽으로 밀림');
  await sheet.getByRole('button', { name: '저장' }).click();
  const notes = page.locator('#note-list > li');
  await expect(notes).toHaveCount(2);
  // Newest first, each with its kind, the club in hand and what was written.
  await expect(notes.first()).toContainText('고칠 점');
  await expect(notes.first()).toContainText('드라이버');
  await expect(notes.first()).toContainText('오른쪽으로 밀림');
  await expect(notes.last()).toContainText('7번 아이언');

  // 되돌리기 takes back the last ten balls, never a note written since.
  await page.getByRole('button', { name: '되돌리기' }).click();
  await expect(count(page)).toHaveText('0');
  await expect(notes).toHaveCount(2);

  await page.reload();
  await expect(notes).toHaveCount(2);
  page.once('dialog', (dialog) => void dialog.accept());
  await notes.first().getByRole('button', { name: '고칠 점 지우기' }).click();
  await expect(notes).toHaveCount(1);

  await page.getByRole('button', { name: '마치기' }).click();
  await expect(page.locator('#f-notes > li')).toHaveCount(1);
  await page.getByRole('button', { name: '저장하고 마치기' }).click();
  await expect(page.locator('#detail-facts')).toContainText('손목을 풀었더니 편함');
  await expect(page.locator('#detail-export')).toHaveValue(/\n\n> 느낀 점\(7번 아이언\): 손목을 풀었더니 편함$/);
  expect((await stored(page, HISTORY))[0].notes).toEqual([expect.objectContaining({ kind: 'feel', club: '7i', text: '손목을 풀었더니 편함' })]);
});

test('keeps the finish sheet\'s words when 되돌리기 takes back a count after them', async ({ page }) => {
  await start(page);
  await add10(page);
  await add10(page);
  await page.getByRole('button', { name: '마치기' }).click();
  await page.locator('#finish-sheet').getByLabel('몸의 느낌').fill('어깨가 편함');
  await page.locator('#finish-sheet').getByRole('button', { name: '닫기' }).click();
  await page.getByRole('button', { name: '되돌리기' }).click();
  await expect(count(page)).toHaveText('10');
  await page.getByRole('button', { name: '마치기' }).click();
  await expect(page.locator('#finish-sheet').getByLabel('몸의 느낌')).toHaveValue('어깨가 편함');
});

test('reads sessions an earlier version kept under the v1 keys, and leaves those keys as they were', async ({ page }) => {
  const { iso } = today();
  const old = done('old', `${iso.slice(0, 7)}-01`, [{ club: '7i', balls: 40 }]);
  const open = { ...done('open', iso, [{ club: 'dr', balls: 20 }]), endedAt: null };
  await page.goto('/');
  await page.evaluate(([history, session]) => {
    localStorage.setItem('range-note:history:v1', JSON.stringify(history));
    localStorage.setItem('range-note:session:v1', JSON.stringify(session));
  }, [[old], open] as const);
  await page.reload();
  await expect(count(page)).toHaveText('20');
  await tab(page, '지난 연습').click();
  await expect(page.locator('#history-list .item')).toHaveCount(1);
  expect((await stored(page, SESSION)).version).toBe(2);
  expect((await stored(page, HISTORY)).map((s: { id: string; notes: unknown[] }) => [s.id, s.notes])).toEqual([['old', []]]);
  expect(await page.evaluate(() => [localStorage.getItem('range-note:session:v1') !== null, localStorage.getItem('range-note:history:v1') !== null])).toEqual([true, true]);
});

test('puts the targets aside while a session\'s view is scrolled, and back at the top', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const seeded = DESIGN_SEED();
  const session = seeded[SESSION] as { blocks: unknown[] };
  // Enough clubs that 연습 scrolls under the dock.
  session.blocks = ['dr', '3w', '5w', 'ut', '4i', '5i', '6i', '7i'].map((club) => ({ club, balls: 10, left: 0, center: 0, right: 0, fat: 0, top: 0, shank: 0 }));
  await seed(page, seeded);
  const opacity = () => page.locator('#marks').evaluate((c) => getComputedStyle(c).opacity);
  await expect.poll(opacity).toBe('1');
  await page.locator('#views').evaluate((el) => el.scrollTo(0, 200));
  await expect.poll(opacity).toBe('0');
  await page.locator('#views').evaluate((el) => el.scrollTo(0, 0));
  await expect.poll(opacity).toBe('1');
});

// ---------- v4: mishits, the view from the bay, and alignment as numbers ----------

test('counts a mishit as a ball and what went wrong with it, into the block, through 되돌리기 and into the journal copy', async ({ page }) => {
  await start(page, '7번 아이언');
  const fat = page.getByRole('button', { name: '뒤땅 친 공 하나 더하기' });
  await fat.click();
  await fat.click();
  await page.getByRole('button', { name: '탑볼 친 공 하나 더하기' }).click();
  await expect(count(page)).toHaveText('3');
  await expect(page.locator('#blocks .miss')).toHaveText('뒤땅 2 · 탑볼 1');
  await page.getByRole('button', { name: '되돌리기' }).click();
  await expect(count(page)).toHaveText('2');
  await expect(page.locator('#blocks .miss')).toHaveText('뒤땅 2');
  await add10(page);
  await page.getByRole('button', { name: '마치기' }).click();
  await expect(page.locator('#finish-summary')).toHaveText('12구 · 7번 아이언 12(뒤땅 2)');
  await page.getByRole('button', { name: '저장하고 마치기' }).click();
  await expect(page.locator('#detail-export')).toHaveValue(/ 12구 · 7번 아이언 12\(뒤땅 2\) /);
  expect((await stored(page, HISTORY))[0].blocks).toEqual([{ club: '7i', balls: 12, left: 0, center: 0, right: 0, fat: 2, top: 0, shank: 0 }]);
});

test('paints the view from the bay: sky above the horizon, field below it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await seed(page, DESIGN_SEED());
  await expect.poll(() => page.locator('#ground').evaluate((c: HTMLCanvasElement) => c.dataset.painted)).toBe('true');
  const [sky, field] = await page.locator('#ground').evaluate((c: HTMLCanvasElement) => {
    const g = c.getContext('2d')!;
    const k = c.width / innerWidth;
    // The mean of a 9px square, so a cloud's edge or a blade of grass does not decide it.
    const mean = (x: number, y: number) => {
      const d = g.getImageData(Math.round((x - 4) * k), Math.round((y - 4) * k), Math.round(9 * k), Math.round(9 * k)).data;
      const sum = [0, 0, 0];
      for (let i = 0; i < d.length; i += 4) { sum[0] += d[i]; sum[1] += d[i + 1]; sum[2] += d[i + 2]; }
      return sum.map((v) => v / (d.length / 4));
    };
    return [mean(innerWidth * 0.2, 72), mean(innerWidth / 2, innerHeight * 0.6)];
  });
  expect(sky[2], 'the sky is blue').toBeGreaterThan(sky[1] + 8);
  expect(sky[2], 'the sky is blue').toBeGreaterThan(sky[0] + 20);
  expect(field[1], 'the field is green').toBeGreaterThan(field[2] + 8);
  expect(field[1], 'the field is green').toBeGreaterThan(field[0] + 8);
});

for (const [width, height] of [[390, 844], [360, 640]] as const) {
  test(`lines things up on a ${width}×${height} phone: one 16px edge, text 16px inside it, the dock on three columns, the bar centred`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await seed(page, DESIGN_SEED());
    const box = (selector: string) => page.locator(selector).first().evaluate((el) => {
      const r = el.getBoundingClientRect();
      return { l: r.left, r: r.right, c: r.left + r.width / 2, m: r.top + r.height / 2 };
    });
    const off: string[] = [];
    const near = (got: number, want: number, what: string) => { if (Math.abs(got - want) > 0.6) off.push(`${what}: ${got.toFixed(1)}, want ${want.toFixed(1)}`); };

    // Every panel on the one 16px edge, both sides.
    for (const selector of ['.today', '#goal-now', '#cue-now', '.note-add', '#blocks', '.notes', '#dock', '.tabbar']) {
      const b = await box(selector);
      near(b.l, 16, `${selector} left`);
      near(b.r, width - 16, `${selector} right`);
    }
    // The words in the panels 16px inside that edge.
    for (const selector of ['#goal-now .goal-head svg', '#cue-now .cue-head svg', '#blocks .b-club', '.notes .label', '.notes .note-kind']) near((await box(selector)).l, 32, `${selector} inset`);
    // The dock on three columns: every row's edges on the same three lines.
    const one = await box('#dir-left');
    const two = await box('#dir-center');
    const three = await box('#dir-right');
    for (const [selector, from, to] of [
      ['#club-btn', one, two], ['#count-btn', three, three], ['#miss-fat', one, one], ['#miss-top', two, two], ['#miss-shank', three, three],
      ['#undo-btn', one, null], ['#add-1', null, one], ['#add-10', two, three],
    ] as const) {
      const b = await box(selector);
      if (from) near(b.l, from.l, `${selector} left`);
      if (to) near(b.r, to.r, `${selector} right`);
    }
    // The words and their icons on one middle line in the buttons.
    for (const id of ['dir-left', 'dir-center', 'dir-right']) near((await box(`#${id} svg`)).m, (await box(`#${id} span`)).m, `#${id} icon middle`);
    // The bar: its title centred on the screen, 홈's drawing and 마치기 on the panels' edge.
    near((await box('.heading')).c, width / 2, 'title centre');
    near((await box('#home-link svg')).l, 16, '홈 drawing left');
    near((await box('#finish-btn')).r, width - 16, '마치기 right');

    // A sheet: its title, its field and its × on the sheet's 16px edges.
    await page.getByRole('button', { name: '고칠 점', exact: true }).click();
    const sheet = await box('#note-sheet');
    near((await box('#note-title')).l, sheet.l + 16, 'sheet title left');
    near((await box('#note-text')).l, sheet.l + 16, 'sheet field left');
    near((await box('#note-sheet [data-close] svg')).r, sheet.r - 16, 'sheet × right');
    await page.keyboard.press('Escape');

    // The start screen's question and place, and a list's section label, on the same 16px edge as the panels.
    await page.evaluate(() => localStorage.removeItem('range-note:session:v2'));
    await page.reload();
    for (const selector of ['.hero h2', '.hero p', '.place', '#start-clubs']) near((await box(selector)).l, selector === '#start-clubs' ? 32 : 16, `${selector} left`);
    await tab(page, '지난 연습').click();
    near((await box('#view-history > .label')).l, 16, '지난 연습 label left');
    expect(off).toEqual([]);
  });
}

// ---------- v5: preset routines, a treadmill's programs: each club to its number, a note on it, then the next ----------

test('runs a preset routine: each club to its number, a note on that club as it ends, then the next club', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '루틴으로 시작' }).click();
  const picker = page.locator('#routine-sheet');
  await expect(picker.locator('.routine')).toHaveCount(6);
  await expect(picker.getByRole('button', { name: /숏게임 70구/ })).toContainText('샌드 20 → 어프로치 20 → 피칭 15 → 7번 아이언 15');
  await picker.getByRole('button', { name: /숏게임 70구/ }).click();
  await expect(picker).toBeHidden();
  await expect(page.locator('#club-name')).toHaveText('샌드');
  const now = page.locator('#routine-now');
  await expect(now).toContainText('1/4');
  await expect(now).toContainText('샌드 0/20구');
  await expect(now).toContainText('30·50m 거리 맞추기');
  await add10(page);
  await expect(now).toContainText('10/20');
  await add10(page);
  // The step is done: its sheet asks for a note on the club that ended, and says what comes next.
  const step = page.locator('#step-sheet');
  await expect(step).toBeVisible();
  await expect(step.locator('#step-title')).toHaveText('샌드 20구 끝');
  await expect(step.locator('#step-next')).toContainText('어프로치 20구');
  // A routine with no examples of its own keeps the notes' own.
  await expect(step.locator('#step-text')).toHaveAttribute('placeholder', /손목을 풀었더니/);
  await step.getByRole('button', { name: '고칠 점', exact: true }).click();
  await expect(step.getByRole('button', { name: '고칠 점', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await step.locator('#step-text').fill('50m가 짧음');
  await step.getByRole('button', { name: '저장하고 다음' }).click();
  await expect(step).toBeHidden();
  await expect(page.locator('#club-name')).toHaveText('어프로치');
  await expect(now).toContainText('2/4');
  expect((await stored(page, SESSION)).notes).toEqual([expect.objectContaining({ kind: 'fix', club: 'sw', text: '50m가 짧음' })]);
  // 되돌리기 takes the move back as a club change, without asking again; below the number, the step asks again.
  const undo = page.getByRole('button', { name: '되돌리기' });
  await undo.click();
  await expect(page.locator('#club-name')).toHaveText('샌드');
  await expect(now).toContainText('1/4');
  await expect(step).toBeHidden();
  await undo.click();
  await expect(now).toContainText('10/20');
  await add10(page);
  await expect(step).toBeVisible();
  await step.getByRole('button', { name: '메모 없이 다음' }).click();
  await expect(now).toContainText('2/4');
  expect((await stored(page, SESSION)).notes).toHaveLength(1);
  // 다음 단계 moves on early, without a note.
  await now.getByRole('button', { name: '다음 단계' }).click();
  await expect(step.locator('#step-title')).toHaveText('어프로치 0/20구에서 넘어가기');
  await step.getByRole('button', { name: '메모 없이 다음' }).click();
  await expect(page.locator('#club-name')).toHaveText('피칭');
  await expect(now).toContainText('3/4');
  await now.getByRole('button', { name: '다음 단계' }).click();
  await step.getByRole('button', { name: '메모 없이 다음' }).click();
  await expect(now).toContainText('4/4');
  // The last club's note ends the routine and opens 마치기, the notes in it.
  await now.getByRole('button', { name: '다음 단계' }).click();
  await expect(step.locator('#step-next')).toContainText('마지막 클럽');
  await step.locator('#step-text').fill('힘 빼니 리듬이 좋음');
  await step.getByRole('button', { name: '저장하고 마치기' }).click();
  await expect(page.locator('#finish-sheet')).toBeVisible();
  await expect(page.locator('#f-notes .note')).toHaveCount(2);
  expect((await stored(page, SESSION)).routine).toEqual({ id: 'short-70', step: 4 });
  await page.keyboard.press('Escape');
  await expect(now).toContainText('루틴을 다 쳤어요');
  await expect(now.getByRole('button', { name: '다음 단계' })).toHaveCount(0);
});

// ---------- v6: a low point routine, its notes asking where the club met the mat ----------

test('runs the low point routine: its drill on the strip, and the note at each club\'s end asks where the club met the mat', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '루틴으로 시작' }).click();
  await page.locator('#routine-sheet').getByRole('button', { name: /로우포인트 80구/ }).click();
  await expect(page.locator('#club-name')).toHaveText('피칭');
  const now = page.locator('#routine-now');
  await expect(now).toContainText('1/5');
  await expect(now).toContainText('9시-3시 펀치');
  await typeCount(page, '15');
  const step = page.locator('#step-sheet');
  await expect(step).toBeVisible();
  await expect(step.locator('#step-hint')).toContainText('9시-3시 펀치');
  await expect(step.locator('#step-next')).toContainText('9번 아이언 15구');
  await expect(step.locator('#step-text')).toHaveAttribute('placeholder', /동전까지 쓸고 지나감/);
  await step.locator('#step-fix').click();
  await expect(step.locator('#step-text')).toHaveAttribute('placeholder', /스친 자리가 공 뒤/);
  await step.locator('#step-text').fill('수건을 한 번 건드림, 스친 자리가 공 바로 뒤');
  await step.getByRole('button', { name: '저장하고 다음' }).click();
  await expect(step).toBeHidden();
  await expect(page.locator('#club-name')).toHaveText('9번 아이언');
  await expect(now).toContainText('2/5');
  await expect(now).toContainText('수건');
  expect((await stored(page, SESSION)).notes).toEqual([expect.objectContaining({ kind: 'fix', club: 'pw', text: '수건을 한 번 건드림, 스친 자리가 공 바로 뒤' })]);
});

// ---------- v13: a direction routine, its step filled by balls tapped by where they went ----------

test('runs the direction routine: the aim on the strip, balls tapped by where they went fill the step, and the note asks how the ball started and bent', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '루틴으로 시작' }).click();
  await page.locator('#routine-sheet').getByRole('button', { name: /방향성 80구/ }).click();
  await expect(page.locator('#club-name')).toHaveText('피칭');
  const now = page.locator('#routine-now');
  await expect(now).toContainText('1/5');
  await expect(now).toContainText('목표선과 평행하게');
  for (const [id, times] of [['dir-center', 10], ['dir-left', 3], ['dir-right', 2]] as const) {
    for (let i = 0; i < times; i++) await page.locator(`#${id}`).click();
  }
  const step = page.locator('#step-sheet');
  await expect(step).toBeVisible();
  await expect(step.locator('#step-hint')).toContainText('목표선과 평행하게');
  await expect(step.locator('#step-next')).toContainText('9번 아이언 15구');
  await expect(step.locator('#step-text')).toHaveAttribute('placeholder', /곧게 출발/);
  await step.locator('#step-fix').click();
  await expect(step.locator('#step-text')).toHaveAttribute('placeholder', /끝에서 오른쪽으로 휨/);
  await step.locator('#step-text').fill('출발은 스팟 위, 끝에서 오른쪽으로 휨');
  await step.getByRole('button', { name: '저장하고 다음' }).click();
  await expect(step).toBeHidden();
  await expect(page.locator('#club-name')).toHaveText('9번 아이언');
  await expect(now).toContainText('2/5');
  await expect(now).toContainText('스팟에 페이스 먼저');
  const saved = await stored(page, SESSION);
  expect(saved.blocks[0]).toEqual({ club: 'pw', balls: 15, left: 3, center: 10, right: 2, fat: 0, top: 0, shank: 0 });
  expect(saved.notes).toEqual([expect.objectContaining({ kind: 'fix', club: 'pw', text: '출발은 스팟 위, 끝에서 오른쪽으로 휨' })]);
});

// ---------- v8: routines made on the phone ----------

test('makes a routine of one\'s own: a name and steps, the same club twice, followed, kept, changed and taken away', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '루틴으로 시작' }).click();
  const picker = page.locator('#routine-sheet');
  await picker.getByRole('button', { name: '내 루틴 만들기' }).click();
  const editor = page.locator('#routine-edit-sheet');
  await expect(editor).toBeVisible();
  const save = editor.getByRole('button', { name: '저장', exact: true });
  await save.click();
  await expect(editor.locator('#r-error')).toHaveText('이름을 적어 주세요.');
  await editor.locator('#r-title').fill('웨지 거리감');
  // The first step: its club picked on the club sheet, its balls, what to work on.
  await editor.getByRole('button', { name: /^1단계 클럽/ }).click();
  await page.locator('#club-grid').getByRole('button', { name: '샌드', exact: true }).click();
  await expect(editor.getByRole('button', { name: /^1단계 클럽/ })).toHaveText('샌드');
  await editor.getByLabel('1단계 공 수').fill('20');
  await editor.getByLabel('1단계 할 것').fill('30m 캐리');
  // A second step starts as the first: the same club, which a routine of one's own may ask for again.
  await editor.getByRole('button', { name: '단계 더하기' }).click();
  await expect(editor.getByRole('button', { name: /^2단계 클럽/ })).toHaveText('샌드');
  await editor.getByLabel('2단계 공 수').fill('10');
  await editor.getByLabel('2단계 할 것').fill('50m 캐리');
  await editor.getByRole('button', { name: '단계 더하기' }).click();
  await editor.getByRole('button', { name: '3단계 지우기' }).click();
  await expect(editor.locator('#r-total')).toHaveText('2단계 · 모두 30구');
  await editor.getByLabel('2단계 공 수').fill('0');
  await save.click();
  await expect(editor.locator('#r-error')).toHaveText('2단계 공은 1부터 100 사이로 적어 주세요.');
  await editor.getByLabel('2단계 공 수').fill('10');
  await save.click();
  await expect(editor).toBeHidden();
  const mine = picker.locator('#my-routine-list .routine', { hasText: '웨지 거리감' });
  await expect(mine).toContainText('30구 · 2단계');
  await expect(mine).toContainText('샌드 20 → 샌드 10');
  expect(await stored(page, ROUTINES_KEY)).toEqual([expect.objectContaining({ title: '웨지 거리감', steps: [{ club: 'sw', balls: 20, focus: '30m 캐리' }, { club: 'sw', balls: 10, focus: '50m 캐리' }] })]);

  // Followed: the same club twice, the second step on a row of its own, counted from none.
  await mine.click();
  await expect(page.locator('#club-name')).toHaveText('샌드');
  const now = page.locator('#routine-now');
  await expect(now).toContainText('1/2');
  await expect(now).toContainText('30m 캐리');
  await add10(page);
  await add10(page);
  await page.locator('#step-sheet').getByRole('button', { name: '메모 없이 다음' }).click();
  await expect(now).toContainText('2/2');
  await expect(now).toContainText('샌드 0/10구');
  await expect(page.locator('#blocks .block-row')).toHaveCount(2);
  // Kept over a reload, the routine read before the session that follows it.
  await page.reload();
  await expect(now).toContainText('샌드 0/10구');

  // Changed and taken away from the picker, once the session is put away.
  await page.getByRole('button', { name: '마치기' }).click();
  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: '버리기' }).click();
  await expect(page.getByRole('button', { name: '루틴으로 시작' })).toContainText('내 루틴 1개');
  await page.getByRole('button', { name: '루틴으로 시작' }).click();
  await picker.getByRole('button', { name: '웨지 거리감 고치기' }).click();
  await expect(editor.locator('#r-title')).toHaveValue('웨지 거리감');
  await expect(editor.getByLabel('2단계 할 것')).toHaveValue('50m 캐리');
  await editor.locator('#r-title').fill('웨지 30·50');
  await save.click();
  await expect(picker.locator('#my-routine-list .routine')).toHaveText(/웨지 30·50/);
  await picker.getByRole('button', { name: '웨지 30·50 고치기' }).click();
  page.once('dialog', (dialog) => dialog.accept());
  await editor.getByRole('button', { name: '이 루틴 지우기' }).click();
  await expect(picker.locator('#my-routines')).toBeHidden();
  await expect(picker.locator('.routine')).toHaveCount(6);
  expect(await stored(page, ROUTINES_KEY)).toEqual([]);
});

// ---------- v9: the day's goal, and each club's trend ----------

test('sets the day\'s goal, follows it while practising, and finds where it ended in 마치기, the past session and the journal copy', async ({ page }) => {
  await start(page, '7번 아이언');
  await page.locator('#goal-open').click();
  const sheet = page.locator('#goal-sheet');
  await expect(sheet.locator('#goal-club')).toHaveText('7번 아이언');
  await expect(sheet.locator('#goal-target')).toHaveValue('10');
  await sheet.getByRole('button', { name: '정하기' }).click();
  const goal = page.locator('#goal-now');
  await expect(goal).toContainText('7번 아이언 실수 10% 이하');
  await expect(goal).toContainText('기록 전');
  await add10(page);
  await page.locator('#miss-fat').click();
  await page.locator('#miss-fat').click();
  await expect(goal).toContainText('17%');
  await expect(goal).toContainText('실수 2 / 12구');
  await expect(goal).toContainText('아직');
  await add10(page);
  await add10(page);
  await expect(goal).toContainText('6%');
  await expect(goal).toContainText('달성');
  // Changing it: the other kind's own number, a number out of range refused, and closing keeps the goal as it was.
  await goal.getByRole('button', { name: '바꾸기' }).click();
  await sheet.getByRole('button', { name: '가운데 늘리기' }).click();
  await expect(sheet.locator('#goal-target')).toHaveValue('50');
  await sheet.locator('#goal-target').fill('101');
  await sheet.getByRole('button', { name: '정하기' }).click();
  await expect(sheet.locator('#goal-error')).toHaveText('0부터 100 사이의 숫자로 적어 주세요.');
  await sheet.getByRole('button', { name: '취소' }).click();
  await expect(goal).toContainText('7번 아이언 실수 10% 이하');
  // Where it ended: in 마치기, then the past session and its journal copy.
  await page.getByRole('button', { name: '마치기' }).click();
  await expect(page.locator('#finish-goal')).toHaveText('오늘의 목표 · 7번 아이언 실수 10% 이하 → 6%, 달성');
  await page.getByRole('button', { name: '저장하고 마치기' }).click();
  await expect(page.locator('#detail-facts')).toContainText('7번 아이언 실수 10% 이하 → 6%, 달성');
  await expect(page.locator('#detail-export')).toHaveValue(/> 오늘의 목표: 7번 아이언 실수 10% 이하 → 6%, 달성/);
});

test('shows each club\'s trend over its past sessions, mishits or the middle, a bar a session', async ({ page }) => {
  const { iso } = today();
  const month = iso.slice(0, 7);
  // Sessions with mishits are records of version 2, their blocks carrying the counts.
  const v2 = (id: string, date: string, blocks: Record<string, string | number>[]) =>
    done(id, date, [], { version: 2, notes: [], routine: null, blocks: blocks.map((b) => ({ left: 0, center: 0, right: 0, fat: 0, top: 0, shank: 0, ...b })) });
  await seed(page, { [HISTORY]: [
    v2('c', `${month}-03`, [{ club: '7i', balls: 20, fat: 1, left: 1, center: 3 }]),
    v2('b', `${month}-02`, [{ club: '7i', balls: 20, fat: 2 }]),
    v2('a', `${month}-01`, [{ club: '7i', balls: 20, fat: 3, top: 1, left: 1, center: 1, right: 1 }]),
  ] });
  await tab(page, '지난 연습').click();
  const rows = page.locator('#trend-list li');
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText('7번 아이언');
  await expect(rows.first()).toContainText('20% → 5%');
  await expect(page.locator('#trend .spark i')).toHaveCount(3);
  // The middle: only the two sessions with 3 checked balls or more count.
  await page.locator('#trend').getByRole('button', { name: '가운데' }).click();
  await expect(page.locator('#trend').getByRole('button', { name: '가운데' })).toHaveAttribute('aria-pressed', 'true');
  await expect(rows.first()).toContainText('33% → 75%');
  await expect(page.locator('#trend .spark i')).toHaveCount(2);
});

// ---------- v10: the virtual nine holes ----------

test('plays the virtual nine holes: a club a shot, the result tapped, rows by club, undo, a club changed for a shot, the lap over and another', async ({ page }) => {
  // The holes' order fixed: with Math.random at 0 the shuffle puts the course's 2nd hole first and its 1st last.
  await page.addInitScript(() => { Math.random = () => 0; });
  await page.goto('/');
  await page.getByRole('button', { name: /실전 9홀로 시작/ }).click();
  const strip = page.locator('#round-now');
  await expect(strip).toContainText('1번 홀 파4');
  await expect(strip).toContainText('샷 1/2');
  await expect(page.locator('#club-name')).toHaveText('드라이버');
  await expect(page.locator('#count-btn')).toHaveText('340m');
  await expect(page.locator('#add-10')).toBeHidden();
  await page.locator('#dir-center').click();
  await expect(strip).toContainText('샷 2/2');
  await expect(page.locator('#club-name')).toHaveText('9번 아이언');
  await page.locator('#miss-fat').click();
  await expect(strip).toContainText('2번 홀 파3');
  await expect(page.locator('#club-name')).toHaveText('7번 아이언');
  // 되돌리기 takes the shot back with where the lap stood.
  await page.getByRole('button', { name: '되돌리기' }).click();
  await expect(strip).toContainText('1번 홀 파4');
  await expect(strip).toContainText('샷 2/2');
  // This shot on another club, the next on the course's again.
  await page.locator('#club-btn').click();
  await page.locator('#club-grid').getByRole('button', { name: '8번 아이언', exact: true }).click();
  await expect(page.locator('#club-name')).toHaveText('8번 아이언');
  await page.locator('#dir-right').click();
  await expect(page.locator('#club-name')).toHaveText('7번 아이언');
  await expect(page.locator('#blocks .block-row')).toHaveCount(2);
  expect((await stored(page, SESSION)).round.tally).toEqual({ left: 0, center: 1, right: 1, fat: 0, top: 0, shank: 0, plain: 0 });
  // The rest of the lap, a tap a shot: 23 in all, then free practice again.
  for (let i = 0; i < 21; i++) await page.locator('#add-1').click();
  await expect(strip).toContainText('실전 9홀 끝');
  await expect(strip).toContainText('23샷');
  await expect(page.locator('#toast')).toContainText('9홀을 마쳤어요');
  await expect(page.locator('#add-10')).toBeVisible();
  await strip.getByRole('button', { name: '한 바퀴 더' }).click();
  await expect(strip).toContainText('1번 홀 파4');
  // How the holes went, in 마치기 and the journal copy.
  await page.getByRole('button', { name: '마치기' }).click();
  await expect(page.locator('#finish-round')).toHaveText('실전 9홀: 23샷 · 가운데 1 · 왼쪽 0 · 오른쪽 1');
  await page.getByRole('button', { name: '저장하고 마치기' }).click();
  await expect(page.locator('#detail-export')).toHaveValue(/> 실전 9홀: 23샷 · 가운데 1 · 왼쪽 0 · 오른쪽 1/);
});

// ---------- v11: the tempo sound ----------

test('sounds the tempo: three beeps a swing, again every few seconds until stopped, and the choice kept', async ({ page }) => {
  // The page's clock under the test's hand, and the beeps counted as the page makes them.
  await page.clock.install();
  await page.addInitScript(() => {
    const w = window as unknown as { tones: number };
    w.tones = 0;
    const make = AudioContext.prototype.createOscillator;
    AudioContext.prototype.createOscillator = function (this: AudioContext) {
      w.tones += 1;
      return make.call(this);
    };
  });
  const tones = () => page.evaluate(() => (window as unknown as { tones: number }).tones);
  await start(page);
  await page.locator('#tempo-open').click();
  const sheet = page.locator('#tempo-sheet');
  await expect(sheet.locator('#tempo-detail')).toHaveText('백스윙 0.8초 · 다운스윙 0.27초');
  await sheet.getByRole('button', { name: '숏게임 2:1' }).click();
  await sheet.getByRole('button', { name: '느리게' }).click();
  await sheet.getByRole('button', { name: '5초마다' }).click();
  await expect(sheet.locator('#tempo-detail')).toHaveText('백스윙 0.6초 · 다운스윙 0.3초');
  await sheet.getByRole('button', { name: '시작' }).click();
  await expect(sheet).toBeHidden();
  const strip = page.locator('#tempo-now');
  await expect(strip).toContainText('템포 2:1 · 느리게 · 5초마다');
  expect(await tones()).toBe(3);
  await page.clock.fastForward(5000);
  expect(await tones()).toBe(6);
  await strip.getByRole('button', { name: '멈추기' }).click();
  await expect(strip).toHaveCount(0);
  await page.clock.fastForward(10000);
  expect(await tones()).toBe(6);
  // The choice is kept for next time, and 한 번 sounds one swing without a strip.
  expect((await stored(page, 'range-note:prefs:v1')).tempo).toEqual({ ratio: 2, pace: 'slow', every: 5 });
  await page.locator('#tempo-open').click();
  await expect(sheet.getByRole('button', { name: '느리게' })).toHaveAttribute('aria-pressed', 'true');
  await sheet.getByRole('button', { name: '한 번' }).click();
  await sheet.getByRole('button', { name: '시작' }).click();
  expect(await tones()).toBe(9);
  await expect(strip).toHaveCount(0);
});

// ---------- v12: mishit patterns ----------

test('points out a mishit piling up on the club in hand with what usually causes it, and once closed, after three more', async ({ page }) => {
  await start(page, '7번 아이언');
  const fat = page.locator('#miss-fat');
  const hint = page.locator('#hint-now');
  for (let i = 0; i < 3; i++) await fat.click();
  // Three balls are too few to call a pattern.
  await expect(hint).toHaveCount(0);
  await add1(page);
  await add1(page);
  await expect(hint).toContainText('7번 아이언 뒤땅 3/5구');
  await expect(hint).toContainText('왼발에 먼저 압력');
  await hint.getByRole('button', { name: '닫기' }).click();
  await expect(hint).toHaveCount(0);
  await fat.click();
  await fat.click();
  await expect(hint).toHaveCount(0);
  await fat.click();
  await expect(hint).toContainText('7번 아이언 뒤땅 6/8구');
  // Another club's row starts clean.
  await switchTo(page, '드라이버');
  await expect(hint).toHaveCount(0);
  await page.locator('#miss-top').click();
  await page.locator('#miss-top').click();
  await page.locator('#miss-top').click();
  await add1(page);
  await add1(page);
  await expect(hint).toContainText('드라이버 탑볼 3/5구');
  await expect(hint).toContainText('숙인 자세 그대로');
});
