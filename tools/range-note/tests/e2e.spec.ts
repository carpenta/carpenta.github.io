import { readFileSync } from 'node:fs';
import { expect, test, type Locator, type Page } from '@playwright/test';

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

const PREFS = 'range-note:prefs:v1';
/** A local date some days before today. */
const daysAgo = (days: number) => {
  const x = new Date();
  x.setDate(x.getDate() - days);
  return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`;
};
/** Saves the session under way as it was counted, from the top bar's stop key; the past-session sheet opens on it. */
async function saveSession(page: Page) {
  await page.getByRole('button', { name: '마치기' }).click();
  await page.locator('#finish-save').click();
  await expect(page.locator('#detail-sheet')).toBeVisible();
}
/** As opened from the home screen (v23): iOS's own flag, since the display mode cannot be set in a test. */
const fromHomeScreen = (page: Page) => page.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true, configurable: true }));

test('opens on the start screen with nothing saved, writes nothing, and links back to the site from 메뉴 (v21)', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#title')).toHaveText('Range Note');
  await expect(page.locator('#start-clubs button')).toHaveCount(14);
  await expect(page.locator('#dock')).toBeHidden();
  // No 홈 key on the top bar since v21; the way back to the site is in 메뉴, at every width (AGENTS.md).
  await expect(page.locator('.top a')).toHaveCount(0);
  await page.locator('#menu-btn').click();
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
  // How many practices are on the phone alone, as a warning, until the first backup (v23).
  await expect(page.locator('#backup-status')).toHaveText('마지막 백업: 없음 · 지난 연습 1개가 이 폰에만 있어요');
  await expect(page.locator('#backup-status')).toHaveClass(/warn/);
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: '파일로 저장' }).click()]);
  expect(download.suggestedFilename()).toBe(`range-note-backup-${iso}.json`);
  const file = readFileSync((await download.path())!, 'utf8');
  // File version 3 since v8 (with the routines made on the phone); the session seeded as record version 1 goes back as 2.
  expect(JSON.parse(file)).toMatchObject({ app: 'range-note', version: 3, history: [{ id: 'a', version: 2, notes: [] }], cues: [{ id: 'c1' }], routines: [] });
  // The backup's date in days, no warning, and how many practices it held, to ask again five on (v23).
  await expect(page.locator('#backup-status')).toHaveText(`마지막 백업: ${iso} (오늘)`);
  await expect(page.locator('#backup-status')).not.toHaveClass(/warn/);
  expect(await stored(page, PREFS)).toMatchObject({ backedUpAt: iso, backedUpCount: 1 });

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

test('asks for a backup file as the first practice is saved, then says how to bring it back (v23)', async ({ page }) => {
  const { iso } = today();
  await start(page);
  await add10(page);
  await saveSession(page);
  const card = page.locator('#keep-card');
  await expect(card).toBeVisible();
  await expect(card.locator('h3')).toHaveText('백업 파일을 저장해 두세요');
  await expect(card.locator('p')).toHaveText('기록은 이 폰에만 있어요. 폰을 바꾸거나 브라우저가 기록을 지워도 이 파일로 되살릴 수 있어요.');
  // At the top of the sheet, over the journal's row.
  expect(await page.locator('#detail-sheet .sheet-body > *').first().getAttribute('id')).toBe('keep-card');
  const [download] = await Promise.all([page.waitForEvent('download'), card.getByRole('button', { name: '파일로 저장' }).click()]);
  expect(download.suggestedFilename()).toBe(`range-note-backup-${iso}.json`);
  expect(JSON.parse(readFileSync((await download.path())!, 'utf8')).history).toHaveLength(1);
  await expect(card.locator('h3')).toHaveText('백업 파일을 저장했어요');
  await expect(card.locator('p')).toHaveText('새 폰에서는 메뉴의 불러오기로 이 파일을 열면 돼요.');
  await expect(card.getByRole('button', { name: '파일로 저장' })).toBeHidden();
  expect(await stored(page, PREFS)).toMatchObject({ backedUpAt: iso, backedUpCount: 1 });
  await card.getByRole('button', { name: '알겠어요' }).click();
  await expect(card).toBeHidden();
  await expect(page.locator('#detail-sheet')).toBeVisible();
  // The next practice is one since the backup: nothing asked.
  await page.keyboard.press('Escape');
  await page.locator('#start-clubs').getByRole('button', { name: '드라이버', exact: true }).click();
  await add10(page);
  await saveSession(page);
  await expect(card).toBeHidden();
});

test('asks again five practices after the last backup or thirty days on, and only as a practice is saved (v23)', async ({ page }) => {
  const base = '기록은 이 폰에만 있어요. 폰을 바꾸거나 브라우저가 기록을 지워도 이 파일로 되살릴 수 있어요.';
  const past = [1, 2, 3, 4, 5].map((n) => done(`p${n}`, daysAgo(n), [{ club: '7i', balls: 30 }]));
  // One practice was kept at the backup four days ago; four more since, and the fifth now.
  await seed(page, { [HISTORY]: past, [PREFS]: { place: '인도어 연습장', backedUpAt: daysAgo(4), backedUpCount: 1 } });
  await page.locator('#start-clubs').getByRole('button', { name: '7번 아이언', exact: true }).click();
  await add10(page);
  await saveSession(page);
  const card = page.locator('#keep-card');
  await expect(card.locator('p')).toHaveText(`${base} 마지막 백업 뒤 연습 5개를 저장했어요.`);
  await card.getByRole('button', { name: '나중에' }).click();
  await expect(card).toBeHidden();
  // A past practice opened from the list asks nothing.
  await page.keyboard.press('Escape');
  await tab(page, '지난 연습').click();
  await page.locator('#history-list .item').first().click();
  await expect(page.locator('#detail-sheet')).toBeVisible();
  await expect(card).toBeHidden();
  // A backup made before v23 counted nothing: thirty days on, it is asked for by the days.
  await seed(page, { [HISTORY]: past.slice(0, 1), [PREFS]: { place: '인도어 연습장', backedUpAt: daysAgo(30) } });
  await page.locator('#start-clubs').getByRole('button', { name: '7번 아이언', exact: true }).click();
  await add10(page);
  await saveSession(page);
  await expect(card.locator('p')).toHaveText(`${base} 마지막 백업이 30일 전이에요.`);
});

test('says once on the start screen that the home screen keeps records longer, with the phone\'s steps in a sheet (v23)', async ({ page }) => {
  await page.goto('/');
  const line = page.locator('#home-line');
  await expect(line).toBeVisible();
  await expect(line.locator('p')).toHaveText('홈 화면에 추가하면 기록이 더 오래 남아요.');
  // Under the start screen's display, which stays the view's top (v22).
  expect(await page.locator('#view-practice > *').evaluateAll((els) => els.slice(0, 2).map((el) => el.id || el.className))).toEqual(['hero display', 'home-line']);
  await line.getByRole('button', { name: '방법 보기' }).click();
  const sheet = page.locator('#home-sheet');
  await expect(sheet).toBeVisible();
  await expect(sheet.locator('h2')).toHaveText('홈 화면에 추가해 두세요');
  await expect(page.locator('#hs-why')).toHaveText('브라우저는 오래 열지 않은 사이트의 기록을 지울 수 있어요. iPhone Safari는 7일이에요. 홈 화면에서 열면 기록이 더 오래 남아요.');
  // This phone's steps: an iPhone's (WebKit's iPhone 13) with its note on its own records, or both where it cannot tell.
  const iphone = await page.evaluate(() => /iPhone/.test(navigator.userAgent));
  await expect(page.locator('#hs-ios')).toBeVisible();
  await expect(page.locator('#hs-android')).toBeVisible({ visible: !iphone });
  await expect(page.locator('#hs-then')).toHaveText('iPhone의 홈 화면 앱은 Safari와 기록을 따로 둬요. Safari에서 남긴 기록은 메뉴에서 파일로 저장한 뒤, 홈 화면 앱의 메뉴에서 불러오면 옮겨져요.');
  // Closed without 알겠어요, the line stays; 알겠어요 puts it away for good.
  await page.keyboard.press('Escape');
  await expect(sheet).toBeHidden();
  await expect(line).toBeVisible();
  await line.getByRole('button', { name: '방법 보기' }).click();
  await sheet.getByRole('button', { name: '알겠어요' }).click();
  await expect(sheet).toBeHidden();
  await expect(line).toHaveCount(0);
  expect(await stored(page, PREFS)).toMatchObject({ homeSeen: true });
  await page.reload();
  await expect(page.locator('#start-clubs')).toBeVisible();
  await expect(line).toHaveCount(0);
});

test('in the home-screen app: no line about adding it, and with nothing stored, how records come over from the browser (v23)', async ({ page }) => {
  const { iso } = today();
  await fromHomeScreen(page);
  await page.goto('/');
  await expect(page.locator('#start-clubs')).toBeVisible();
  await expect(page.locator('#home-line')).toHaveCount(0);
  const card = page.locator('#gone-card');
  await expect(card).toBeVisible();
  await expect(card.locator('p')).toHaveText('이 앱에는 아직 기록이 없어요. 홈 화면 앱은 브라우저와 기록을 따로 둘 수 있어요. 브라우저에서 메뉴의 파일로 저장을 누른 뒤 여기서 불러오세요.');
  // 불러오기 is 메뉴's: what it adds, the card goes with.
  const file = JSON.stringify({ app: 'range-note', version: 3, history: [done('a', iso, [{ club: 'dr', balls: 20 }])], cues: [], routines: [] });
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), card.getByRole('button', { name: '불러오기' }).click()]);
  await chooser.setFiles({ name: 'backup.json', mimeType: 'application/json', buffer: Buffer.from(file) });
  await expect(page.locator('#toast')).toHaveText('지난 연습 1개, 스윙 큐 0개를 더했어요.');
  await expect(card).toHaveCount(0);
  await page.reload();
  await expect(page.locator('#start-clubs')).toBeVisible();
  await expect(card).toHaveCount(0);
});

test('puts the home-screen app\'s note away with 확인 for the visit, and keeps it away once anything is stored (v23)', async ({ page }) => {
  await fromHomeScreen(page);
  await page.goto('/');
  const card = page.locator('#gone-card');
  await card.getByRole('button', { name: '확인' }).click();
  await expect(card).toHaveCount(0);
  await page.reload();
  await expect(card).toBeVisible();
  await seed(page, { [CUES]: [{ id: 'c1', title: '리듬', steps: ['천천히'], club: '', pinned: true, date: today().iso }] });
  await expect(page.locator('#start-clubs')).toBeVisible();
  await expect(card).toHaveCount(0);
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

// ---------- v14: the tee-up machine, measured as v2 measured Fairway Note's glass ----------

/**
 * What one screen shows, by the system's measures: background colours as sRGB bytes (anything see-through listed apart),
 * the machine's own grounds resolved from its tokens, radii per corner, shadows by shape, type sizes of text, keys whose
 * face is off their kind, and glows (a text shadow, or a shadow with no offset and a blur) off the display, with the
 * display's own counted. An element wholly under an open modal dialog and not in it is covered, so it is not counted.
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
  const rgb = ([r, g, b]: number[]) => `rgb(${r} ${g} ${b})`;
  const probe = document.createElement('i');
  document.body.append(probe);
  const token = (name: string) => {
    probe.style.backgroundColor = `var(--${name})`;
    return rgb(bytes(getComputedStyle(probe).backgroundColor));
  };
  const grounds = ['housing', 'housing-deep', 'plate', 'plate-up', 'lid', 'gun', 'gun-down', 'silver', 'silver-down', 'key-down', 'well', 'lcd', 'tape', 'tape-ink', 'tape-track', 'data', 'track'].map(token);
  const led = token('led');
  const silver = [token('silver'), token('silver-down')];

  probe.remove();
  const firstStop = (image: string) => /(rgba?\([^)]*\)|#[0-9a-f]{3,8}|color\([^)]*\))/i.exec(image)?.[1];
  const modal = [...document.querySelectorAll('dialog[open]')].find((d) => d.matches(':modal'));
  const cover = modal?.getBoundingClientRect();
  const seen = { background: new Map<string, string[]>(), radius: new Map<string, string[]>(), shadow: new Map<string, string[]>(), fontSize: new Map<string, string[]>() };
  const add = (m: Map<string, string[]>, k: string, d: string) => m.set(k, [...(m.get(k) ?? []), d]);
  const desc = (el: Element) => el.tagName.toLowerCase() + (el.id ? `#${el.id}` : '') + (el.classList.length ? `.${[...el.classList].slice(0, 2).join('.')}` : '');
  // A key's face: its own colour (flat since v17's 시안 5), or a gradient's first stop. Silver is a screen's main action's and what is
  // chosen's alone (v17), and the LED's amber no key's.
  const faces: string[] = [];
  for (const control of document.querySelectorAll('button, a[href], [role="tab"]')) {
    const box = control.getBoundingClientRect();
    if (!box.width || !box.height || !(control as HTMLElement).checkVisibility?.()) continue;
    if (modal && !modal.contains(control)) continue;
    const cs = getComputedStyle(control);
    const solid = bytes(cs.backgroundColor);
    const stop = firstStop(cs.backgroundImage);
    const face = solid[3] > 0 ? rgb(solid) : stop ? rgb(bytes(stop)) : '';
    if (face === led) faces.push(`${desc(control)} in the LED's amber`);
    const chosen = control.classList.contains('primary') || ['aria-pressed', 'aria-selected', 'aria-expanded'].some((name) => control.getAttribute(name) === 'true');
    if (silver.includes(face) && !chosen) faces.push(`${desc(control)} in silver, neither the main action nor chosen`);

  }
  const glows: string[] = [];
  let lit = 0;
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
    // No word glows (v21: the display's words lost their glow, which blurred them); the display's light is its lit segments.
    if (cs.textShadow !== 'none') glows.push(d);
    if (cs.boxShadow !== 'none') {
      const shape = cs.boxShadow.replace(/(rgba?|color|oklab|oklch|lab|lch|hsla?)\([^)]*\)/g, 'c');
      add(seen.shadow, shape, d);
      if (/c 0px 0px (?!0px)\d+px/.test(shape)) glows.push(d);
    }
  }
  lit = [...document.querySelectorAll('.lcd .led .on')].filter((p) => p.getBoundingClientRect().width > 0 && getComputedStyle(p).filter !== 'none').length;
  const list = (m: Map<string, string[]>) => [...m.entries()].map(([v, l]) => `${v} (${[...new Set(l)].slice(0, 3).join(' ')})`);
  return { background: list(seen.background), radius: list(seen.radius), shadow: list(seen.shadow), fontSize: list(seen.fontSize), grounds, faces: [...new Set(faces)], glows: [...new Set(glows)], lit };
}

/**
 * Every visible word's contrast on what is really under it: the page's body, then each layer above it (a plate, a key's
 * face at its lightest, the display, a sheet's backdrop and the sheet), then the word's own colour. Text shadows are left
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
  const firstStop = (image: string) => /(rgba?\([^)]*\)|#[0-9a-f]{3,8}|color\([^)]*\))/i.exec(image)?.[1];
  const page = rgba(getComputedStyle(document.body).backgroundColor);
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
    let under = page;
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
  // v25: a preset whose first step has its drill's video, so the strip's 영상 key is checked with the rest.
  ['루틴 중', async (page) => { await page.keyboard.press('Escape'); await page.locator('#routine-sheet .routine', { hasText: '방향성 80구' }).click(); await add10(page); await page.locator('#miss-fat').click(); }],
  // (v26: a mishit last, so the step's lights, part lit, and 되돌리기's word in the mishits' red are measured.)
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
  // The ask for a backup file at the top of the sheet that opens as the practice is saved (v23).
  ['백업 권함', (page) => page.locator('#finish-save').click()],
  ['지난 연습', async (page) => { await page.keyboard.press('Escape'); await tab(page, '지난 연습').click(); }],
  ['상세', (page) => page.locator('#history-list .item').first().click()],
  ['스윙 큐', async (page) => { await page.keyboard.press('Escape'); await tab(page, '스윙 큐').click(); }],
  // The start checks (v22): another set picked on the keys under 스윙 큐's display.
  ['스윙 큐 세트', (page) => page.locator('#cue-sets button').last().click()],
  ['메뉴', (page) => page.getByRole('button', { name: '메뉴' }).click()],
  // A free practice's first moments (v22): the start check where a cue would stand, until the first ball.
  ['시작 점검', async (page) => { await page.keyboard.press('Escape'); await page.evaluate(() => localStorage.clear()); await page.goto('/'); await page.locator('#start-clubs button').first().click(); }],
  // Keeping the records (v23): the home screen's steps over a fresh start, then the home-screen app with nothing stored.
  ['홈 화면 안내', async (page) => { await page.evaluate(() => localStorage.clear()); await page.goto('/'); await page.locator('#home-line button').click(); }],
  ['빈 홈 화면 앱', async (page) => { await page.keyboard.press('Escape'); await fromHomeScreen(page); await page.goto('/'); }],
];

/**
 * A shadow's layers on the machine: a metal key's cut edge (an even 1px ring, no top-lit bevel), the gap it sits in
 * and its foot, a key or a plate pressed in, the lid's lip and its shade up the page (v20) and the top plate's down it
 * (v24), a plate's bed and light, the display's window and rim, the drop under what floats, and a 1px edge.
 */
const SHADOW_LAYER = /^c (0px 1px 0px 0px inset|0px 1px 0px 1px|0px 2px 4px 0px inset|0px 1px 3px 0px inset|0px 2px 10px 0px inset|0px 0px 0px 1px( inset)?|0px 8px 24px 0px|0px -1px 0px 0px|0px -12px 28px 0px|0px 1px 0px 0px|0px 12px 28px 0px)$/;

const settle = (page: Page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));

for (const [width, height] of [[390, 844], [375, 553]] as const) {
  test.describe(`the tee-up machine on a ${width}×${height} phone (v14)`, () => {
    test.use({ viewport: { width, height }, deviceScaleFactor: 2 });

    test('every screen keeps to the machine: its grounds, four radii, its shadows and five type sizes, each key faced by what it does, and light only on the display', async ({ page }) => {
      const over: string[] = [];
      for (const [name, go] of DESIGN_SCREENS) {
        await go(page);
        await settle(page);
        const found = await page.evaluate(styleInventory);
        const limit = (what: string, values: string[], max: number) => {
          if (values.length > max) over.push(`${name}: ${values.length} ${what} (≤ ${max}): ${values.join(' | ')}`);
        };
        // Nothing see-through and no colour of its own: every ground is one of the machine's.
        const off = found.background.filter((b) => !found.grounds.includes(b.replace(/ \(.*$/, '')));
        if (off.length) over.push(`${name}: grounds off the machine: ${off.join(' | ')}`);
        limit('radii', found.radius, 4);
        const radii = found.radius.map((r) => r.replace(/ \(.*$/, '')).filter((r) => !['14px', '8px', '6px'].includes(r));
        if (radii.length) over.push(`${name}: radii off the scale: ${radii.join(' | ')}`);
        const layers = found.shadow.map((s) => s.replace(/ \(.*$/, '')).flatMap((s) => s.split(/, (?=c )/)).filter((l) => !SHADOW_LAYER.test(l));
        if (layers.length) over.push(`${name}: shadow layers off the machine: ${layers.join(' | ')}`);
        limit('type sizes', found.fontSize, 5);
        if (found.faces.length) over.push(`${name}: keys faced off their kind: ${found.faces.join(' | ')}`);
        if (found.glows.length) over.push(`${name}: glows off the display: ${found.glows.join(' ')}`);
        // While a session's 연습 shows the display, it glows.
        if (name === '연습 중' && found.lit === 0) over.push(`${name}: the display does not glow`);
      }
      expect(over).toEqual([]);
    });

    test('every word on every screen reads at 4.5:1, large words at 3:1, on what is under it', async ({ page }) => {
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

test('draws nothing under the screens: no canvas, the page the machine\'s darker ground under the lid (v14, v20)', async ({ page }) => {
  await page.goto('/');
  expect(await page.locator('canvas').count()).toBe(0);
  const [body, housing] = await page.evaluate(() => {
    const probe = document.createElement('i');
    probe.style.backgroundColor = 'var(--housing-deep)';
    document.body.append(probe);
    const colour = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return [getComputedStyle(document.body).backgroundColor, colour];
  });
  expect(body).toBe(housing);
});

test('lays the machine over the page\'s foot as a lid (v20): across the screen, its display and keys on the views\' 16px edge, the views\' keys on it, its top corners round, and before a session the views\' keys its top', async ({ page }) => {
  await seed(page, DESIGN_SEED());
  const box = (selector: string) => page.locator(selector).first().evaluate((el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return { left: r.left, right: innerWidth - r.right, bottom: innerHeight - r.bottom, corner: cs.borderTopLeftRadius, foot: cs.borderBottomLeftRadius }; });
  const over = (selector: string) => page.evaluate((s) => document.getElementById('views')!.getBoundingClientRect().bottom - document.querySelector(s)!.getBoundingClientRect().top, selector);
  const band = await box('.tabbar');
  expect(band.left).toBeCloseTo(0, 0);
  expect(band.right).toBeCloseTo(0, 0);
  expect(band.bottom).toBeCloseTo(0, 0);
  expect((await box('#tab-practice')).left).toBeCloseTo(16, 0);
  expect((await box('#menu-btn')).right).toBeCloseTo(16, 0);
  const lid = await box('#dock');
  expect(lid.left).toBeCloseTo(0, 0);
  expect(lid.right).toBeCloseTo(0, 0);
  expect(lid.corner).toBe('14px');
  expect(lid.foot).toBe('0px');
  const lcd = await box('#lcd');
  expect(lcd.left).toBeCloseTo(16, 0);
  expect(lcd.right).toBeCloseTo(16, 0);
  // It lies 20px over the page's foot; the page runs on under it.
  expect(await over('#dock')).toBeCloseTo(20, 0);
  // On another view there is no machine, and the views' keys are the lid's top.
  await page.locator('#tab-history').click();
  await expect(page.locator('#dock')).toBeHidden();
  expect((await box('.tabbar')).corner).toBe('14px');
  expect(await over('.tabbar')).toBeCloseTo(20, 0);
});

test('lights the lid\'s power lamp while a session runs, whichever view is up, and cuts the model name by it (v21)', async ({ page }) => {
  await page.goto('/');
  const look = (selector: string, pseudo: string, prop: string) => page.locator(selector).first().evaluate((el, [p, q]) => getComputedStyle(el, p).getPropertyValue(q), [pseudo, prop] as const);
  const token = (name: string) => page.evaluate((n) => { const i = document.createElement('i'); i.style.backgroundColor = `var(--${n})`; document.body.append(i); const c = getComputedStyle(i).backgroundColor; i.remove(); return c; }, name);
  const off = await token('lamp-off');
  const on = await token('red-dot');
  // Before a session the views' keys are the lid's top, the lamp out.
  expect(await look('.tabbar', '::after', 'background-color')).toBe(off);
  expect(await look('.tabbar', '::before', 'content')).toContain('RANGE NOTE');
  await start(page, '7번 아이언');
  expect(await look('#dock', '::after', 'background-color')).toBe(on);
  expect(await look('#dock', '::before', 'content')).toContain('RN-20');
  // Still lit on another view while the session runs.
  await page.locator('#tab-history').click();
  await expect(page.locator('#dock')).toBeHidden();
  expect(await look('.tabbar', '::after', 'background-color')).toBe(on);
});

test('rings a key that has the keyboard\'s focus in silver, not the LED\'s amber (v21)', async ({ page }) => {
  await page.goto('/');
  const silver = await page.evaluate(() => { const i = document.createElement('i'); i.style.color = 'var(--silver)'; document.body.append(i); const c = getComputedStyle(i).color; i.remove(); return c; });
  let ring: { tag: string; colour: string; style: string; width: string } | null = null;
  for (let i = 0; i < 12 && !ring; i++) {
    await page.keyboard.press('Tab');
    ring = await page.evaluate(() => { const el = document.activeElement as HTMLElement | null; if (!el || el.tagName !== 'BUTTON') return null; const cs = getComputedStyle(el); return { tag: el.tagName, colour: cs.outlineColor, style: cs.outlineStyle, width: cs.outlineWidth }; });
  }
  expect(ring).not.toBeNull();
  expect(ring!.style).toBe('solid');
  expect(ring!.width).toBe('2px');
  expect(ring!.colour).toBe(silver);
});

test('opens a sheet with the sheet itself in focus and no ring on its ✕ (v21)', async ({ page }) => {
  await page.goto('/');
  await page.locator('#menu-btn').click();
  const sheet = page.locator('#menu-sheet');
  await expect(sheet).toBeVisible();
  expect(await page.evaluate(() => document.activeElement?.id)).toBe('menu-sheet');
  const close = sheet.getByRole('button', { name: '닫기' });
  expect(await close.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('none');
  // A key the keyboard reaches is ringed in silver (the test above). Tab is left out here: WebKit's Tab, as Safari's by
  // default, does not move to a sheet's buttons at all, so it would test the engine rather than the app.
});

test('keys the counter in metal (v17): gunmetal keys with 6px corners, flat, a fine grain and no sheen, 되돌리기 and +1 square, +10 in silver, and 가운데\'s target dot red', async ({ page }) => {
  await seed(page, DESIGN_SEED());
  const found = await page.evaluate(() => {
    const probe = document.createElement('i');
    document.body.append(probe);
    const token = (name: string) => {
      probe.style.backgroundColor = `var(--${name})`;
      return getComputedStyle(probe).backgroundColor;
    };
    const faces = { gun: token('gun'), silver: token('silver'), red: token('red-dot') };
    probe.remove();
    const look = (id: string) => {
      const el = document.getElementById(id)!;
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return { radius: cs.borderTopLeftRadius, face: cs.backgroundColor, image: cs.backgroundImage, grain: getComputedStyle(el, '::before').backgroundImage, width: r.width, height: r.height };
    };
    const dot = getComputedStyle(document.querySelector('#dir-center svg .ic-s')!).fill;
    return { faces, dot, keys: Object.fromEntries(['dir-left', 'dir-center', 'dir-right', 'miss-fat', 'miss-top', 'miss-shank', 'undo-btn', 'add-1', 'add-10'].map((id) => [id, look(id)])) };
  });
  for (const [id, key] of Object.entries(found.keys)) {
    expect(key.radius, id).toBe('6px');
    // A flat face in its metal's colour with no light laid over it, and a grain of fine lines: no sheen (the user found
    // v17's first keys too round and their white gloss old, 2026-12-05).
    expect(key.image, id).toBe('none');
    expect(key.face, id).toBe(id === 'add-10' ? found.faces.silver : found.faces.gun);
    expect(key.grain, id).toMatch(/^repeating-linear-gradient\(/);
    expect(key.grain, id).not.toMatch(/radial-gradient/);
  }
  expect(found.keys['add-10'].grain, 'the silver key\'s grain is its own').not.toBe(found.keys['dir-left'].grain);
  for (const id of ['undo-btn', 'add-1']) expect(Math.abs(found.keys[id].width - found.keys[id].height), `${id} is square`).toBeLessThanOrEqual(0.5);
  expect(found.dot).toBe(found.faces.red);
});

test('puts out the glow and the unlit segments, and sets the second words at full strength, when the phone asks for more contrast', async ({ page }) => {
  await page.emulateMedia({ contrast: 'more' });
  await seed(page, DESIGN_SEED());
  const looks = await page.evaluate(() => {
    const cs = (selector: string) => getComputedStyle(document.querySelector(selector)!);
    return {
      name: cs('.club-btn').textShadow, unit: cs('.count-btn .unit').textShadow, lit: cs('.led .on').filter,
      unlit: cs('.led .off').fill, window: cs('.lcd').backgroundColor,
      day: cs('.day').color, led: cs('.club-btn').color,
      soft: cs('.dir .txt').color, label: cs('body').color,
    };
  });
  expect(looks.name).toBe('none');
  expect(looks.unit).toBe('none');
  expect(looks.lit).toBe('none');
  expect(looks.unlit).toBe(looks.window);
  expect(looks.day).toBe(looks.led);
  expect(looks.soft).toBe(looks.label);
});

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

// ---------- v4: mishits, and alignment as numbers ----------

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

for (const [width, height] of [[390, 844], [360, 640]] as const) {
  test(`lines things up on a ${width}×${height} phone: one 16px edge, text 16px inside it, the keys on three columns under the display, the bar centred`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await seed(page, DESIGN_SEED());
    const box = (selector: string) => page.locator(selector).first().evaluate((el) => {
      const r = el.getBoundingClientRect();
      return { l: r.left, r: r.right, c: r.left + r.width / 2, m: r.top + r.height / 2 };
    });
    const off: string[] = [];
    const near = (got: number, want: number, what: string) => { if (Math.abs(got - want) > 0.6) off.push(`${what}: ${got.toFixed(1)}, want ${want.toFixed(1)}`); };

    // Every panel on the one 16px edge, both sides.
    for (const selector of ['#goal-now', '#cue-now', '.note-add', '#blocks', '.notes', '#lcd']) {
      const b = await box(selector);
      near(b.l, 16, `${selector} left`);
      near(b.r, width - 16, `${selector} right`);
    }
    // The machine's lid runs across the screen (v20); its display stands on the same 16px edge.
    const lid = await box('#dock');
    near(lid.l, 0, 'the lid left');
    near(lid.r, width, 'the lid right');
    // The words in the panels 16px inside that edge.
    for (const selector of ['#goal-now .goal-head svg', '#cue-now .cue-head svg', '#blocks .b-club', '.notes .label', '.notes .note-kind']) near((await box(selector)).l, 32, `${selector} inset`);
    // The keys on three columns, the display over all three: every row's edges on the same three lines.
    const one = await box('#dir-left');
    const two = await box('#dir-center');
    const three = await box('#dir-right');
    for (const [selector, from, to] of [
      ['#lcd', one, three], ['#miss-fat', one, one], ['#miss-top', two, two], ['#miss-shank', three, three],
      ['#undo-btn', one, null], ['#add-1', null, one], ['#add-10', two, three],
    ] as const) {
      const b = await box(selector);
      if (from) near(b.l, from.l, `${selector} left`);
      if (to) near(b.r, to.r, `${selector} right`);
    }
    // The words and their icons on one middle line in the buttons.
    for (const id of ['dir-left', 'dir-center', 'dir-right']) near((await box(`#${id} svg`)).m, (await box(`#${id} span`)).m, `#${id} icon middle`);
    // The bar: its title centred on the screen, 마치기's stop key on the panels' edge, square (v21; 홈 went into 메뉴).
    near((await box('.heading')).c, width / 2, 'title centre');
    expect(await page.locator('#finish-btn').evaluate((el) => { const r = el.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), el.querySelector('svg')?.getAttribute('data-icon')]; })).toEqual([44, 44, 'stop']);
    near((await box('#finish-btn')).r, width - 16, '마치기 right');

    // A sheet: its title, its field and its × on the sheet's 16px edges.
    await page.getByRole('button', { name: '고칠 점', exact: true }).click();
    const sheet = await box('#note-sheet');
    near((await box('#note-title')).l, sheet.l + 16, 'sheet title left');
    near((await box('#note-text')).l, sheet.l + 16, 'sheet field left');
    near((await box('#note-sheet [data-close] svg')).r, sheet.r - 16, 'sheet × right');
    await page.keyboard.press('Escape');

    // The start screen's display and place on the panels' 16px edge, the question's words 16px inside it; a list's section label on the edge.
    await page.evaluate(() => localStorage.removeItem('range-note:session:v2'));
    await page.reload();
    for (const [selector, left] of [['.hero', 16], ['.hero h2', 32], ['.hero p', 32], ['.place', 16], ['#start-clubs', 32]] as const) near((await box(selector)).l, left, `${selector} left`);
    await tab(page, '지난 연습').click();
    near((await box('#view-history > .label')).l, 16, '지난 연습 label left');
    // The displays on 지난 연습 and 스윙 큐 (v22) across the panels' edges, their words 16px inside, as the start screen's.
    for (const selector of ['#history-display', '#history-display h2', '#history-last']) near((await box(selector)).l, selector === '#history-display' ? 16 : 32, `${selector} left`);
    near((await box('#history-display')).r, width - 16, '지난 연습 display right');
    await tab(page, '스윙 큐').click();
    for (const [selector, left] of [['#cue-display', 16], ['#cue-display h2', 32], ['#cue-display .steps', 32], ['#cue-sets', 16], ['#cue-keep', 16], ['#cue-add', 16]] as const) near((await box(selector)).l, left, `${selector} left`);
    for (const selector of ['#cue-display', '#cue-sets', '#cue-keep']) near((await box(selector)).r, width - 16, `${selector} right`);
    near((await box('#cue-display .tag')).r, width - 32, '스윙 큐 display tag right');
    expect(off).toEqual([]);
  });
}

// ---------- v5: preset routines, a treadmill's programs: each club to its number, a note on it, then the next ----------

test('runs a preset routine: each club to its number, a note on that club as it ends, then the next club', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '루틴으로 시작' }).click();
  const picker = page.locator('#routine-sheet');
  await expect(picker.locator('.routine')).toHaveCount(12);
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

// ---------- v15: a sequence routine, the lower body first ----------

test('runs the sequence routine: feet together on the strip, its ten balls filled by mishits and +1, and the note asks what moved first', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '루틴으로 시작' }).click();
  await page.locator('#routine-sheet').getByRole('button', { name: /시퀀스 80구/ }).click();
  await expect(page.locator('#club-name')).toHaveText('7번 아이언');
  const now = page.locator('#routine-now');
  await expect(now).toContainText('1/5');
  await expect(now).toContainText('발 모으고 풀스윙');
  for (let i = 0; i < 2; i++) await page.locator('#miss-fat').click();
  for (let i = 0; i < 8; i++) await page.locator('#add-1').click();
  const step = page.locator('#step-sheet');
  await expect(step).toBeVisible();
  await expect(step.locator('#step-hint')).toContainText('발 모으고 풀스윙');
  await expect(step.locator('#step-next')).toContainText('8번 아이언 15구');
  await expect(step.locator('#step-text')).toHaveAttribute('placeholder', /왼발을 딛고 내려오니/);
  await step.locator('#step-fix').click();
  await expect(step.locator('#step-text')).toHaveAttribute('placeholder', /어깨가 먼저 돎/);
  await step.locator('#step-text').fill('발을 모으니 팔이 먼저 나감, 뒤땅 둘');
  await step.getByRole('button', { name: '저장하고 다음' }).click();
  await expect(step).toBeHidden();
  await expect(page.locator('#club-name')).toHaveText('8번 아이언');
  await expect(now).toContainText('2/5');
  await expect(now).toContainText('탑에서 왼발 딛고');
  const saved = await stored(page, SESSION);
  expect(saved.blocks[0]).toEqual({ club: '7i', balls: 10, left: 0, center: 0, right: 0, fat: 2, top: 0, shank: 0 });
  expect(saved.notes).toEqual([expect.objectContaining({ kind: 'fix', club: '7i', text: '발을 모으니 팔이 먼저 나감, 뒤땅 둘' })]);
});

// ---------- v16: an address routine, the setup before the swing ----------

test('runs the address routine: the hand hung on the strip, a step moved on without a note, and the same club twice on rows of its own', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '루틴으로 시작' }).click();
  await page.locator('#routine-sheet').getByRole('button', { name: /어드레스 70구/ }).click();
  await expect(page.locator('#club-name')).toHaveText('9번 아이언');
  const now = page.locator('#routine-now');
  await expect(now).toContainText('1/5');
  await expect(now).toContainText('오른손 늘어뜨려');
  await add10(page);
  const step = page.locator('#step-sheet');
  await expect(step).toBeVisible();
  await expect(step.locator('#step-next')).toContainText('7번 아이언 15구');
  await expect(step.locator('#step-text')).toHaveAttribute('placeholder', /손을 늘어뜨리니/);
  await step.locator('#step-fix').click();
  await expect(step.locator('#step-text')).toHaveAttribute('placeholder', /허벅지 선이 오른쪽/);
  await step.getByRole('button', { name: '메모 없이 다음' }).click();
  await expect(step).toBeHidden();
  await expect(now).toContainText('2/5');
  await expect(now).toContainText('스친 자리');
  await add10(page);
  for (let i = 0; i < 5; i++) await page.locator('#add-1').click();
  await expect(step).toBeVisible();
  await expect(step.locator('#step-next')).toContainText('7번 아이언 15구');
  await step.getByRole('button', { name: '메모 없이 다음' }).click();
  // The same club again: a row of its own, counted from none.
  await expect(page.locator('#club-name')).toHaveText('7번 아이언');
  await expect(now).toContainText('3/5');
  await expect(now).toContainText('엉덩이부터 접고');
  await expect(count(page)).toHaveText('0');
  await page.locator('#add-1').click();
  const saved = await stored(page, SESSION);
  expect(saved.blocks.map((b: { club: string; balls: number }) => [b.club, b.balls])).toEqual([['9i', 10], ['7i', 15], ['7i', 1]]);
  expect(saved.notes).toEqual([]);
});

// ---------- v18: the driver routine, decided behind the ball ----------

test('runs the driver routine: balance first on the strip, a note that asks about deciding, and the driver\'s step to decide behind the ball and take one feel', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '루틴으로 시작' }).click();
  const pick = page.locator('#routine-sheet').getByRole('button', { name: /드라이버 집중 60구/ });
  await expect(pick).toContainText('느낌 하나');
  await pick.click();
  await expect(page.locator('#club-name')).toHaveText('9번 아이언');
  const now = page.locator('#routine-now');
  await expect(now).toContainText('1/5');
  await expect(now).toContainText('피니시에서 3초');
  await add10(page);
  const step = page.locator('#step-sheet');
  await expect(step).toBeVisible();
  await expect(step.locator('#step-next')).toContainText('유틸리티 10구');
  await expect(step.locator('#step-text')).toHaveAttribute('placeholder', /뒤에서 정하고 들어가니/);
  await step.locator('#step-fix').click();
  await expect(step.locator('#step-text')).toHaveAttribute('placeholder', /생각이 바뀐 공들/);
  await step.getByRole('button', { name: '메모 없이 다음' }).click();
  await expect(now).toContainText('2/5');
  await expect(now).toContainText('템포 소리 3:1');
  // 유틸리티 and 3번 우드, ten balls each, then the driver.
  for (const next of ['3번 우드 10구', '드라이버 25구']) {
    await add10(page);
    await expect(step).toBeVisible();
    await expect(step.locator('#step-next')).toContainText(next);
    await step.getByRole('button', { name: '메모 없이 다음' }).click();
  }
  await expect(page.locator('#club-name')).toHaveText('드라이버');
  await expect(now).toContainText('4/5');
  await expect(now).toContainText('뒤에서 정하고, 들어서면 느낌 하나로');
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
  await expect(picker.locator('.routine')).toHaveCount(12);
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

test('points out a mishit piling up on the club in hand with what usually causes it and how to check it (v19), and once closed, after three more', async ({ page }) => {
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
  await expect(hint).toContainText('발을 모으고 10구');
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
  await expect(hint).toContainText('왼손 위로 오면 먼 거예요');
});

// ---------- v22: each routine read back, what to check as practice starts, and a display atop every view ----------

test('reads a routine back: how to tell each step went right on its strip, its balls and a hint at its end with why the next, and the steps at 마치기 (v22)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: '루틴으로 시작' }).click();
  await page.locator('#routine-sheet').getByRole('button', { name: /방향성 80구/ }).click();
  const now = page.locator('#routine-now');
  await expect(now.locator('.routine-check')).toHaveText('확인 · 발끝 선이 스틱과 나란하면 성공');
  await expect(now.locator('.routine-check')).toBeVisible();
  for (const [side, times] of [['center', 4], ['right', 7], ['left', 1]] as const) for (let i = 0; i < times; i++) await check(page, side);
  for (let i = 0; i < 3; i++) await add1(page);
  const step = page.locator('#step-sheet');
  await expect(step).toBeVisible();
  await expect(step.locator('#step-check')).toHaveText('확인 · 발끝 선이 스틱과 나란하면 성공');
  await expect(step.locator('#step-review')).toHaveAttribute('data-kind', 'side');
  await expect(step.locator('#step-review-line')).toHaveText('15구 · 가운데 4/12');
  await expect(step.locator('#step-review-hint')).toHaveText('오른쪽 7구: 원인을 짐작하기보다 다음 공 전에 스틱과 스팟부터 다시 맞추고, 스팟 위로 출발했는지 보세요.');
  await expect(step.locator('#step-why')).toHaveText('페이스를 먼저 목표에 맞추고 몸은 그다음에 맞춰요.');
  await step.getByRole('button', { name: '메모 없이 다음' }).click();
  await expect(now.locator('.routine-check')).toHaveText('확인 · 선 뒤에도 페이스가 스팟을 보는지');
  // A short phone keeps the strip to three lines: the check comes again at the step's end.
  await page.setViewportSize({ width: 360, height: 640 });
  await expect(now.locator('.routine-check')).toBeHidden();
  await page.setViewportSize({ width: 390, height: 844 });
  for (let i = 0; i < 6; i++) await check(page, 'center');
  for (let i = 0; i < 2; i++) await check(page, 'left');
  for (let i = 0; i < 3; i++) await add1(page);
  await page.locator('#finish-btn').click();
  const finish = page.locator('#finish-sheet');
  await expect(finish.locator('#f-routine-title')).toHaveText('루틴 · 방향성 80구');
  await expect(finish.locator('#f-routine li')).toHaveText(['1. 피칭 15/15구 · 가운데 4/12', '2. 9번 아이언 11/15구 · 가운데 6/8']);
  await expect(finish.locator('#f-routine-best')).toHaveText('가운데가 가장 많았던 단계 · 2. 9번 아이언, 가운데 75%');
  await expect(finish.locator('#f-routine-work')).toHaveText('다음에 볼 단계 · 1. 피칭, 가운데 33%: 스틱이나 클럽을 발끝 앞에, 목표선과 평행하게');
});

test('reads a mishit pile back at a drill\'s step end in its own words, and sums the drill by its mishits (v22)', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '루틴으로 시작' }).click();
  await page.locator('#routine-sheet').getByRole('button', { name: /로우포인트 80구/ }).click();
  await add10(page);
  for (let i = 0; i < 4; i++) await page.locator('#miss-fat').click();
  await add1(page);
  const step = page.locator('#step-sheet');
  await expect(step).toBeVisible();
  await expect(step.locator('#step-review')).toHaveAttribute('data-kind', 'miss');
  await expect(step.locator('#step-review-line')).toHaveText('15구 · 뒤땅 4');
  await expect(step.locator('#step-review-hint')).toHaveText('뒤땅 4구: 최저점이 공 뒤예요. 왼발에 먼저 압력을 싣고 손을 공 앞에 두세요. 수건을 다시 깔아 보세요.');
  await step.getByRole('button', { name: '메모 없이 다음' }).click();
  await add10(page);
  await page.locator('#finish-btn').click();
  const finish = page.locator('#finish-sheet');
  await expect(finish.locator('#f-routine li')).toHaveText(['1. 피칭 15/15구 · 뒤땅 4', '2. 9번 아이언 10/15구']);
  await expect(finish.locator('#f-routine-best')).toHaveText('실수가 가장 적었던 단계 · 2. 9번 아이언, 0/10구');
  await expect(finish.locator('#f-routine-work')).toHaveText('다음에 볼 단계 · 1. 피칭, 실수 4/15구: 9시-3시 펀치, 손을 공 앞에 두고 끊어 치기');
  // A free practice's finish shows no routine.
  await page.keyboard.press('Escape');
  await page.evaluate(() => localStorage.clear());
  await start(page);
  await add10(page);
  await page.locator('#finish-btn').click();
  await expect(page.locator('#f-routine-row')).toBeHidden();
});

test('recommends what to check as practice starts from the last session, on 스윙 큐\'s display and the practice screen until the first ball, and keeps a set into 내 큐 (v22)', async ({ page }) => {
  await page.goto('/');
  await tab(page, '스윙 큐').click();
  const display = page.locator('#cue-display');
  await expect(page.locator('#view-cues > *').first()).toHaveId('cue-display');
  await expect(display.locator('h2')).toHaveText('셋업 점검');
  await expect(display.locator('.tag')).toHaveText('오늘 추천');
  await expect(display.locator('p')).toHaveText('지난 연습 기록이 없어요. 셋업부터 맞추고 시작해요.');
  await expect(display.locator('.steps li')).toHaveText(['오른손을 늘어뜨려 공과의 거리 맞추기', '빈스윙이 스친 자리에 공 놓기', '엉덩이부터 접고 팔은 툭 늘어뜨리기', '페이스를 스팟에 먼저, 발은 그다음']);
  // Not on the start screen, where the clubs stand at the foot; on the practice screen before the first ball.
  await tab(page, '연습').click();
  await expect(page.locator('#cue-start')).toHaveCount(0);
  await page.locator('#start-clubs').getByRole('button', { name: '7번 아이언', exact: true }).click();
  await expect(page.locator('#cue-start .title')).toHaveText('시작 점검 · 셋업 점검');
  await expect(page.locator('#cue-start .tag')).toHaveText('추천');
  await add10(page);
  await expect(page.locator('#cue-start')).toHaveCount(0);
  for (let i = 0; i < 4; i++) await page.locator('#miss-fat').click();
  await page.locator('#finish-btn').click();
  await page.getByRole('button', { name: '저장하고 마치기' }).click();
  // Saving opens the past session's sheet over 지난 연습 (v3); put it away.
  await page.keyboard.press('Escape');
  await tab(page, '스윙 큐').click();
  await expect(display.locator('h2')).toHaveText('정타 점검');
  await expect(display.locator('p')).toHaveText('지난 연습 7번 아이언 뒤땅 4/14구: 최저점부터 보고 시작해요.');
  // The sets on keys under the display, the one shown pressed and the recommended one marked.
  const keys = page.locator('#cue-sets');
  await expect(keys.getByRole('button')).toHaveCount(6);
  await expect(keys.getByRole('button', { name: /정타 점검/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(keys.getByRole('button', { name: /정타 점검/ })).toContainText('추천');
  await keys.getByRole('button', { name: /드라이버 점검/ }).click();
  await expect(display.locator('h2')).toHaveText('드라이버 점검');
  await expect(display.locator('.tag')).toHaveText('드라이버');
  await expect(display.locator('p')).toContainText('김수현');
  await expect(keys.getByRole('button', { name: /드라이버 점검/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(keys.getByRole('button', { name: /드라이버 점검/ })).toBeFocused();
  // Kept once into 내 큐, a club's set unpinned; the first common one pinned, standing on the practice screen as a cue.
  await page.locator('#cue-keep').click();
  await expect(page.locator('#cue-list > li')).toHaveCount(1);
  await expect(page.locator('#cue-list .title')).toHaveText('드라이버 점검');
  await expect(page.locator('#cue-keep')).toBeDisabled();
  await expect(page.locator('#cue-keep')).toHaveText('내 큐에 있어요');
  await keys.getByRole('button', { name: /몸 상태/ }).click();
  await expect(page.locator('#cue-keep')).toBeEnabled();
  await page.locator('#cue-keep').click();
  expect(await stored(page, CUES)).toEqual([
    expect.objectContaining({ title: '몸 상태', club: '', pinned: true, steps: ['균형: 피니시에서 3초 서 있기', '템포: 템포 소리 3:1에 빈스윙 두 번', '긴장: 그립과 어깨 힘 빼기'] }),
    expect.objectContaining({ title: '드라이버 점검', club: 'dr', pinned: false }),
  ]);
  await tab(page, '연습').click();
  await expect(page.locator('#cue-now .title')).toHaveText('몸 상태');
  // A routine brings its own first step, so no start check stands over it.
  await page.getByRole('button', { name: '루틴으로 시작' }).click();
  await page.locator('#routine-sheet').getByRole('button', { name: /숏게임 70구/ }).click();
  await expect(page.locator('#cue-start')).toHaveCount(0);
});

test('opens 지난 연습 on a display as the start screen does: the month\'s figures and the last practice in the LED\'s light (v22)', async ({ page }) => {
  await page.goto('/');
  await tab(page, '지난 연습').click();
  await expect(page.locator('#view-history > *').first()).toHaveId('history-display');
  await expect(page.locator('#history-display h2')).toHaveText('아직 마친 연습이 없어요');
  const { iso, d } = today();
  await seed(page, { [HISTORY]: [done('a', iso, [{ club: '7i', balls: 40, center: 5 }])] });
  await tab(page, '지난 연습').click();
  await expect(page.locator('#history-display h2')).toHaveText(`${d.getMonth() + 1}월`);
  await expect(page.locator('#month-stats')).toHaveText(/연습1번공40구시간1시간/);
  await expect(page.locator('#history-last')).toHaveText(`마지막 연습 · ${d.getMonth() + 1}월 ${d.getDate()}일 (${WEEKDAYS[d.getDay()]}) · 40구`);
  // The display's window and amber, the same as the start screen's and the counter's.
  const colours = (selector: string) => page.locator(selector).evaluate((el) => { const cs = getComputedStyle(el); return [cs.backgroundColor, cs.color]; });
  expect(await colours('#history-display')).toEqual(['rgb(23, 18, 10)', 'rgb(255, 183, 51)']);
  await tab(page, '스윙 큐').click();
  expect(await colours('#cue-display')).toEqual(['rgb(23, 18, 10)', 'rgb(255, 183, 51)']);
  await tab(page, '연습').click();
  expect(await colours('.hero')).toEqual(['rgb(23, 18, 10)', 'rgb(255, 183, 51)']);
});

// ---------- v24: the tempo on its display, and the top plate ----------

/** Which cells of a tempo display are lit, or dim, by their place on the bar (0 the ball, 19 the top). */
const cells = (meter: Locator, state: 'on' | 'dim') => meter.locator(`.meter-bar rect.${state}`).evaluateAll((all) => all.map((c) => Number(c.getAttribute('data-i'))));

test('shows the tempo on a display of its own: a head out to the top and back three times as fast, a dimmer trail behind it, the ball\'s cell flashing at impact and the seconds to the next swing; the sheet runs a silent swing at the tempo chosen first (v24)', async ({ page }) => {
  // The page's clock stands still but for the test's hand, so each frame is where the test says it is.
  await page.clock.install({ time: new Date('2026-12-06T09:00:00') });
  await start(page);
  await page.clock.pauseAt(new Date('2026-12-06T09:00:05'));
  const phase = (meter: Locator) => meter.getAttribute('data-phase');

  await page.locator('#tempo-open').click();
  const sheet = page.locator('#tempo-sheet');
  const preview = sheet.locator('#tempo-preview');
  await expect(preview.locator('.meter-bar rect')).toHaveCount(20);
  await expect(preview.locator('.meter-count')).toHaveCount(0);
  await page.clock.runFor(400);
  expect(await phase(preview)).toBe('back');
  await page.clock.runFor(500);
  expect(await phase(preview)).toBe('down');
  await page.clock.runFor(600);
  expect(await phase(preview)).toBe('rest');
  // A choice starts the preview over at its own tempo: the short game's backswing is over by 0.6s, the full swing's is not.
  await sheet.getByRole('button', { name: '숏게임 2:1' }).click();
  await page.clock.runFor(600);
  expect(await phase(preview)).toBe('down');
  await sheet.getByRole('button', { name: '풀스윙 3:1' }).click();
  await page.clock.runFor(600);
  expect(await phase(preview)).toBe('back');

  await sheet.getByRole('button', { name: '시작' }).click();
  await expect(sheet).toBeHidden();
  const meter = page.locator('#tempo-now #tempo-meter');
  await expect(meter.locator('.meter-bar rect')).toHaveCount(20);
  // The beeps begin 60ms after the tap. Halfway up the backswing (0.4s) the head is halfway out, a short trail behind it.
  await page.clock.runFor(460);
  expect(await phase(meter)).toBe('back');
  const [out] = await cells(meter, 'on');
  expect(out).toBeGreaterThanOrEqual(8);
  expect(out).toBeLessThanOrEqual(10);
  const slow = (await cells(meter, 'dim')).length;
  expect(slow).toBeGreaterThan(0);
  // Halfway down (0.93s) it is halfway back with a longer trail: it runs three times as fast.
  await page.clock.runFor(533);
  expect(await phase(meter)).toBe('down');
  const [back] = await cells(meter, 'on');
  expect(back).toBeGreaterThanOrEqual(8);
  expect(back).toBeLessThanOrEqual(11);
  expect((await cells(meter, 'dim')).length).toBeGreaterThanOrEqual(2 * slow);
  // Past impact the ball's cell flashes, then stays dim, and the display counts the seconds to the next swing.
  await page.clock.runFor(200);
  expect(await phase(meter)).toBe('rest');
  expect(await cells(meter, 'on')).toEqual([0]);
  await page.clock.runFor(700);
  expect(await cells(meter, 'on')).toEqual([]);
  expect(await cells(meter, 'dim')).toEqual([0]);
  await expect(meter.locator('.meter-count')).toHaveAttribute('data-led', ' 9');
  await page.clock.runFor(7400);
  await expect(meter.locator('.meter-count')).toHaveAttribute('data-led', ' 1');
  // Ten seconds on, the next swing: the head runs again and the count starts over.
  await page.clock.runFor(800);
  expect(await phase(meter)).toBe('back');
  await expect(meter.locator('.meter-count')).toHaveAttribute('data-led', '10');
  // 멈추기 takes the display away with the sound.
  await page.locator('#tempo-now').getByRole('button', { name: '멈추기' }).click();
  await expect(page.locator('#tempo-meter')).toHaveCount(0);
});

test('runs no head on the tempo\'s display when motion is reduced: its two ends stay dim and light with their beeps (v24)', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install({ time: new Date('2026-12-06T09:00:00') });
  await start(page);
  await page.clock.pauseAt(new Date('2026-12-06T09:00:05'));
  await page.locator('#tempo-open').click();
  await page.locator('#tempo-start').click();
  const meter = page.locator('#tempo-meter');
  await page.clock.runFor(460);
  expect(await cells(meter, 'on')).toEqual([]);
  expect(await cells(meter, 'dim')).toEqual([0, 19]);
  // The top's beep (0.8s) lights the top's end.
  await page.clock.runFor(420);
  expect(await cells(meter, 'on')).toEqual([19]);
});

test('lays the top bar over the page\'s head as the lid lies over its foot: the lid\'s colour, its foot rounded, its shade down the page, and the page scrolling on under it (v24)', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto('/');
  const bar = page.locator('header.top');
  const look = await bar.evaluate((el) => {
    const cs = getComputedStyle(el);
    return { ground: cs.backgroundColor, corners: [cs.borderTopLeftRadius, cs.borderTopRightRadius, cs.borderBottomRightRadius, cs.borderBottomLeftRadius], shadow: cs.boxShadow };
  });
  expect(look.ground).toBe(await page.locator('nav.tabbar').evaluate((el) => getComputedStyle(el).backgroundColor));
  expect(look.corners).toEqual(['0px', '0px', '14px', '14px']);
  expect(look.shadow).toContain('0px 12px 28px');
  const box = (await bar.boundingBox())!;
  const foot = box.y + box.height;
  // The page runs on under the plate as under the lid; at rest its first panel stands 12px clear of the plate's foot.
  expect((await page.locator('#views').boundingBox())!.y).toBeLessThan(foot - 10);
  const first = page.locator('#view-practice > :first-child');
  expect(Math.round((await first.boundingBox())!.y - foot)).toBe(12);
  // Scrolled, the panel passes under the plate, which is what shows there.
  await page.locator('#views').evaluate((v) => v.scrollTo(0, 80));
  const under = (await first.boundingBox())!;
  expect(under.y).toBeLessThan(foot);
  expect(await page.evaluate(([x, y]) => !!document.elementFromPoint(x, y)?.closest('header.top'), [under.x + 40, foot - 4])).toBe(true);
});

test('brings the tempo\'s display into view as it starts, whole between the top plate and the lid, though 템포 sat lower down a small phone (v24)', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await start(page);
  // 템포 sits under the start check here: reaching it scrolls the page down, past where the strip will stand.
  await page.locator('#tempo-open').click();
  await page.locator('#tempo-start').click();
  const plate = (await page.locator('header.top').boundingBox())!;
  const strip = (await page.locator('#tempo-now').boundingBox())!;
  const lid = (await page.locator('#dock').boundingBox())!;
  expect(Math.round(strip.y - (plate.y + plate.height))).toBe(12);
  expect(strip.y + strip.height).toBeLessThanOrEqual(lid.y);
});

// ---------- v25: a step's drill on its official video, and four more presets ----------

test('links a step to its drill\'s official video outside the app, a key beside 다음 단계, only where the step has one (v25)', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto('/');
  await page.getByRole('button', { name: '루틴으로 시작' }).click();
  await page.locator('#routine-sheet').getByRole('button', { name: /로우포인트 80구/ }).click();
  const now = page.locator('#routine-now');
  await expect(now).toContainText('1/5');
  // The punch has no video, so no key.
  await expect(now.getByRole('link')).toHaveCount(0);
  await typeCount(page, '15');
  await page.locator('#step-sheet').getByRole('button', { name: '메모 없이 다음' }).click();
  await expect(now).toContainText('2/5');
  const video = now.getByRole('link', { name: '영상 · HackMotion' });
  await expect(video).toBeVisible();
  await expect(video).toHaveText('영상');
  await expect(video).toHaveAttribute('href', 'https://www.youtube.com/watch?v=raX0f4iwOWM');
  await expect(video).toHaveAttribute('target', '_blank');
  await expect(video).toHaveAttribute('rel', 'noopener noreferrer');
  // On the head's row before 다음 단계, the row within the strip even on a small phone.
  const head = now.locator('.routine-head');
  const [key, next, row] = await Promise.all([video.boundingBox(), now.getByRole('button', { name: '다음 단계' }).boundingBox(), head.boundingBox()]);
  expect(Math.abs(key!.y + key!.height / 2 - (next!.y + next!.height / 2))).toBeLessThan(2);
  expect(key!.x + key!.width).toBeLessThanOrEqual(next!.x);
  expect(next!.x + next!.width).toBeLessThanOrEqual(row!.x + row!.width + 0.5);
  expect(await head.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
});

test('runs the draw and fade routine: the start and the bend apart first, then a draw from a body set right, its video on the strip (v25)', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '루틴으로 시작' }).click();
  const picker = page.locator('#routine-sheet');
  await expect(picker.getByRole('button', { name: /드로우 · 페이드 60구/ })).toContainText('7번 아이언 10 → 7번 아이언 15 → 7번 아이언 15 → 7번 아이언 20');
  await picker.getByRole('button', { name: /드로우 · 페이드 60구/ }).click();
  const now = page.locator('#routine-now');
  await expect(now).toContainText('1/4');
  await expect(now).toContainText('출발한 쪽과 휜 쪽을 나눠 보기');
  await typeCount(page, '10');
  const step = page.locator('#step-sheet');
  await expect(step.locator('#step-next')).toContainText('7번 아이언 15구, 드로우: 몸은 목표 오른쪽');
  await expect(step.locator('#step-why')).toContainText('매킬로이');
  await step.getByRole('button', { name: '메모 없이 다음' }).click();
  await expect(now).toContainText('2/4');
  await expect(now.locator('.routine-check')).toHaveText('확인 · 오른쪽 출발, 왼쪽으로 휘면 성공');
  await expect(now.getByRole('link', { name: '영상 · SBS Golf 레슨' })).toHaveAttribute('href', 'https://www.youtube.com/watch?v=20px5E1JBW0');
});

for (const [width, height] of [[390, 844], [360, 640]] as const) {
  test(`lights a step's balls on the display, a cell a ball beside the count with the balls left, at ${width}×${height} (v26)`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.getByRole('button', { name: '루틴으로 시작' }).click();
    await page.locator('#routine-sheet').getByRole('button', { name: /방향성 80구/ }).click();
    const lights = page.locator('#step-lights');
    await expect(lights).toBeVisible();
    await expect(lights.locator('rect')).toHaveCount(15);
    await expect(lights.locator('rect.on')).toHaveCount(0);
    await expect(page.locator('#step-left')).toHaveText('15');
    for (let i = 0; i < 3; i++) await check(page, 'center');
    await expect(lights.locator('rect.on')).toHaveCount(3);
    await expect(lights.locator('rect.off')).toHaveCount(12);
    await expect(page.locator('#step-left')).toHaveText('12');
    // On the display, whole and clear of the count: beside it on a tall phone, in the day's place on a short one.
    const [box, display, digits] = await Promise.all([lights.boundingBox(), page.locator('#lcd').boundingBox(), page.locator('#count-btn').boundingBox()]);
    expect(box!.x).toBeGreaterThanOrEqual(display!.x);
    expect(box!.y).toBeGreaterThanOrEqual(display!.y);
    expect(box!.x + box!.width).toBeLessThanOrEqual(display!.x + display!.width + 0.5);
    expect(box!.y + box!.height).toBeLessThanOrEqual(display!.y + display!.height + 0.5);
    if (height < 700) {
      await expect(page.locator('.day')).toBeHidden();
      expect(box!.x + box!.width).toBeLessThanOrEqual(digits!.x + 0.5);
    } else {
      await expect(page.locator('.day')).toBeVisible();
      expect(box!.x).toBeGreaterThanOrEqual(digits!.x + digits!.width - 0.5);
    }
    expect(await lights.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    // Another club than the step's counts for no step, so the lights go out of the display; back on its club they return.
    await switchTo(page, '7번 아이언');
    await expect(lights).toBeHidden();
    await expect(page.locator('.day')).toBeVisible();
    await page.getByRole('button', { name: '되돌리기' }).click();
    await expect(lights.locator('rect.on')).toHaveCount(3);
  });
}

test('names on 되돌리기 what it would take back: a ball by where it went or its mishit, balls by their number, a club, a step (v26)', async ({ page }) => {
  for (const [width, height] of [[390, 844], [360, 640]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.getByRole('button', { name: '7번 아이언' }).click();
    const undo = page.locator('#undo-btn');
    const word = page.locator('#undo-word');
    await expect(undo).toBeDisabled();
    await expect(word).toBeHidden();
    await expect(page.locator('#step-lights')).toBeHidden();
    await check(page, 'center');
    await expect(word).toHaveText('가운데');
    await expect(undo).toHaveAccessibleName('되돌리기, 가운데');
    // The word whole inside the square key, under its arrow.
    const [key, text, arrow] = await Promise.all([undo.boundingBox(), word.boundingBox(), undo.locator('svg').boundingBox()]);
    expect(text!.x).toBeGreaterThanOrEqual(key!.x);
    expect(text!.x + text!.width).toBeLessThanOrEqual(key!.x + key!.width + 0.5);
    expect(text!.y + text!.height).toBeLessThanOrEqual(key!.y + key!.height + 0.5);
    expect(text!.y).toBeGreaterThanOrEqual(arrow!.y + arrow!.height - 0.5);
    expect(Math.abs(key!.width - key!.height)).toBeLessThanOrEqual(0.5);
    expect(await word.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    await page.locator('#miss-fat').click();
    await expect(word).toHaveText('뒤땅');
    await add10(page);
    await expect(word).toHaveText('+10');
    await switchTo(page, '드라이버');
    await expect(word).toHaveText('클럽');
    await undo.click();
    await expect(word).toHaveText('+10');
    await undo.click();
    await expect(word).toHaveText('뒤땅');
    await undo.click();
    await expect(word).toHaveText('가운데');
    await undo.click();
    await expect(word).toBeHidden();
    await expect(undo).toBeDisabled();
    await expect(undo).toHaveAccessibleName('되돌리기');
    await expect(count(page)).toHaveText('0');
  }
  // A routine's step moved on, its club taken up with it, is 단계.
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.getByRole('button', { name: '루틴으로 시작' }).click();
  await page.locator('#routine-sheet').getByRole('button', { name: /방향성 80구/ }).click();
  await check(page, 'left');
  await expect(page.locator('#undo-word')).toHaveText('왼쪽');
  await page.locator('#routine-now').getByRole('button', { name: '다음 단계' }).click();
  await page.locator('#step-sheet').getByRole('button', { name: '메모 없이 다음' }).click();
  await expect(page.locator('#routine-now')).toContainText('2/5');
  await expect(page.locator('#undo-word')).toHaveText('단계');
  await page.getByRole('button', { name: '되돌리기' }).click();
  await expect(page.locator('#routine-now')).toContainText('1/5');
  await expect(page.locator('#undo-word')).toHaveText('왼쪽');
});

test('words 되돌리기\'s mishit in the mishit keys\' red and a direction or a number in the keys\' own colour (v26)', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '7번 아이언' }).click();
  const colour = (selector: string) => page.locator(selector).evaluate((el) => getComputedStyle(el).color);
  await page.locator('#miss-top').click();
  await expect(page.locator('#undo-word')).toHaveText('탑볼');
  expect(await colour('#undo-word')).toBe(await colour('#miss-top'));
  await check(page, 'right');
  await expect(page.locator('#undo-word')).toHaveText('오른쪽');
  expect(await colour('#undo-word')).toBe(await colour('#dir-right span'));
  await add1(page);
  expect(await colour('#undo-word')).toBe(await colour('#add-1'));
});

test('listens for touches on the page once, passively, so an iPhone shows a metal key pressed under a finger (v26)', async ({ page }) => {
  // iOS Safari sets :active only where a touch listener is on the element or above it (WebKit bug 138816).
  await page.addInitScript(() => {
    const seen: { on: string; options: unknown }[] = [];
    (window as unknown as { touchListeners: typeof seen }).touchListeners = seen;
    const add = EventTarget.prototype.addEventListener;
    EventTarget.prototype.addEventListener = function (this: EventTarget, type: string, listener: EventListenerOrEventListenerObject | null, options?: boolean | AddEventListenerOptions) {
      if (type === 'touchstart') seen.push({ on: this === document ? 'document' : String(this), options });
      return add.call(this, type, listener, options);
    };
  });
  await page.goto('/');
  await expect(page.getByRole('button', { name: '루틴으로 시작' })).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as { touchListeners: unknown[] }).touchListeners)).toEqual([{ on: 'document', options: { passive: true } }]);
});

// ---------- v27: the edges checked once more: keys in a row on one top and bottom, the bar's four keys one width,
// the start screen's words on the panels' 16px line, the strips' keys as far inside as their words ----------

for (const [width, height] of [[390, 844], [360, 640]] as const) {
  test(`lines up the keys' edges on a ${width}×${height} phone (v27): 되돌리기, +1 and +10 on one top and bottom, the four bar keys one width, the start keys' words 16px inside, the tape's keys 16px from its top and right`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const box = (selector: string) => page.locator(selector).first().evaluate((el) => {
      const r = el.getBoundingClientRect();
      return { t: r.top, b: r.bottom, l: r.left, r: r.right, w: r.width, h: r.height };
    });
    const off: string[] = [];
    const near = (got: number, want: number, what: string) => { if (Math.abs(got - want) > 0.6) off.push(`${what}: ${got.toFixed(1)}, want ${want.toFixed(1)}`); };

    // In a session, the strips over the view as the panels: their words 16px inside top and foot, the goal's key
    // as far from its top as from its right.
    await seed(page, DESIGN_SEED());
    const goal = await box('#goal-now');
    const change = await box('#goal-now .goal-head .btn');
    near(change.t - goal.t, 16, 'goal key from the top');
    near(goal.r - change.r, 16, 'goal key from the right');
    near(goal.b - (await box('#goal-now .goal-bar')).b, 16, 'goal bar from the foot');
    const cue = await box('#cue-now');
    near((await box('#cue-now .cue-head')).t - cue.t, 16, 'cue words from the top');
    near(cue.b - (await box('#cue-now .steps')).b, 16, 'cue words from the foot');

    // Before a session: the start keys' icons and counts on the line the question's words stand on, 16px inside.
    await page.evaluate(() => localStorage.removeItem('range-note:session:v2'));
    await page.reload();
    near((await box('.place span')).l, 32, '장소 left');
    for (const id of ['routine-open', 'round-open']) {
      near((await box(`#${id} svg`)).l, 32, `#${id} icon left`);
      near((await box(`#${id} .meta`)).r, width - 32, `#${id} count right`);
    }
    // The bar's keys: the three views and 메뉴, four keys one width.
    const practice = await box('#tab-practice');
    for (const id of ['tab-history', 'tab-cues', 'menu-btn']) near((await box(`#${id}`)).w, practice.w, `#${id} width`);

    // A routine under way: its tape's keys as far from the tape's top as from its right, the panels' 16px; the
    // program as far from its foot.
    await page.getByRole('button', { name: '루틴으로 시작' }).click();
    await page.locator('#routine-sheet').getByRole('button', { name: /방향성 80구/ }).click();
    const tape = await box('#routine-now');
    const next = await box('#routine-now .routine-head .btn:last-child');
    near(next.t - tape.t, 16, 'tape key from the top');
    near(tape.r - next.r, 16, 'tape key from the right');
    near((await box('#routine-now .routine-step')).t - next.b, 8, 'tape key to the step');
    near(tape.b - (await box('#routine-now .routine-bar')).b, 16, 'tape program from the foot');

    // The adds row: the two square keys and +10 on one top and one bottom, +10 still a full tap tall.
    const undo = await box('#undo-btn');
    const one = await box('#add-1');
    const ten = await box('#add-10');
    near(one.w, one.h, '+1 square');
    for (const [b, what] of [[one, '+1'], [ten, '+10']] as const) {
      near(b.t, undo.t, `${what} top`);
      near(b.b, undo.b, `${what} bottom`);
    }
    expect(ten.h).toBeGreaterThanOrEqual(48);
    expect(off).toEqual([]);
  });
}
