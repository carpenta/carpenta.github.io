import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

const SESSION = 'range-note:session:v1';
const HISTORY = 'range-note:history:v1';
const CUES = 'range-note:cues:v1';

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
  await expect(page.locator('#title')).toHaveText('연습장 노트');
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
  await expect(page.locator('#total')).toHaveText('24구');
  await expect(page.locator('#blocks .dir .txt')).toHaveText('왼쪽 1 · 가운데 2 · 오른쪽 0');
  await page.reload();
  await expect(count(page)).toHaveText('24');
  expect((await stored(page, SESSION)).blocks).toEqual([{ club: '7i', balls: 24, left: 1, center: 2, right: 0 }]);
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
  await expect(page.locator('#total')).toHaveText('300구');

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
  await expect(page.locator('#cue-list .tag')).toHaveText('고정됨');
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
  expect(JSON.parse(file)).toMatchObject({ app: 'range-note', version: 1, history: [{ id: 'a' }], cues: [{ id: 'c1' }] });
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
    const sideways = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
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
