import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, test, type Page } from '@playwright/test';

const STORAGE_KEY = 'park-golf-note:round:v1';

/** Taps the keypad: the shots of the player being entered. */
const key = (page: Page, shots: number) => page.getByRole('button', { name: `${shots}타`, exact: true }).click();
const row = (page: Page, player: number) => page.locator(`#players .player[data-player="${player}"]`);
const total = (page: Page, player: number) => page.locator(`#summary .stat[data-player="${player}"] .sum-strokes`);
const toPar = (page: Page, player: number) => page.locator(`#summary .stat[data-player="${player}"] .topar`);

async function players(page: Page, count: number, names: string[] = []) {
  await page.getByRole('button', { name: `${count}명`, exact: true }).click();
  for (const [i, name] of names.entries()) {
    const input = page.getByLabel(`${i + 1}번째 사람 이름`);
    await input.fill(name);
    await input.blur();
  }
}

/** A saved round in this tool's format: `holes` scores for one player on courses A and B. */
function savedRound(date: string, holes: number[], extra: Record<string, unknown> = {}) {
  const pars = Array.from({ length: 9 }, () => 3);
  const scores = Array.from({ length: 18 }, (_, h) => [{ shots: holes[h] ?? 0, penalties: 0 }]);
  return JSON.stringify({ version: 1, date, venue: '', players: ['1번'], courses: [{ name: 'A', pars }, { name: 'B', pars: [...pars] }], scores, current: holes.length, ...extra });
}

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

test('records a group by keypad and totals it without network or other storage', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if ((url.hostname !== '127.0.0.1' && url.hostname !== 'localhost') || request.method() !== 'GET' || request.postData()) requests.push(request.url());
  });
  await page.goto('/');
  await expect(page.locator('#hole-title')).toHaveText('A코스 1번 홀');
  await expect(page.locator('.par-pick [aria-checked="true"]')).toHaveText('파3');
  await players(page, 2, ['김']);

  // The keypad fills the selected player and moves on to the next one.
  await expect(row(page, 0)).toHaveClass(/selected/);
  await key(page, 3);
  await expect(row(page, 0).locator('.player-score')).toHaveText('3');
  await expect(row(page, 1)).toHaveClass(/selected/);
  await key(page, 3);
  await row(page, 1).locator('.penalty').click();
  await expect(row(page, 1).locator('.player-score')).toHaveText('5');
  await expect(row(page, 1).locator('.player-detail')).toHaveText('3 + 벌타 1');
  await expect(page.locator('#pad-label')).toHaveText('고칠 사람을 누르세요');
  await expect(page.getByRole('button', { name: '4타', exact: true })).toBeDisabled();

  await page.locator('#next-hole').click();
  await expect(page.locator('#hole-title')).toHaveText('A코스 2번 홀');
  await expect(row(page, 0)).toHaveClass(/selected/);
  await key(page, 1);
  await expect(row(page, 0).locator('.player-detail')).toHaveText('홀인원');
  await key(page, 2);

  await expect(total(page, 0)).toHaveText('4');
  await expect(toPar(page, 0)).toHaveText('-2');
  await expect(total(page, 1)).toHaveText('7');
  await expect(toPar(page, 1)).toHaveText('+1');
  await expect(page.locator('#sum-holes')).toHaveText('2/18');
  await expect(page.locator('#results .ranking li').first()).toHaveText('1위 김 4타 (-2)');
  await expect(page.locator('#results .ranking li').nth(1)).toHaveText('2위 2번 7타 (+1)');
  await expect(page.locator('#hole-tabs button[data-hole="0"]')).toHaveClass(/complete/);

  const card = page.locator('.scorecard').first();
  await expect(card.locator('caption')).toContainText('A코스');
  await expect(card.locator('tbody tr').nth(1).locator('td').first()).toHaveText('3');
  await expect(card.locator('tbody tr').nth(1).locator('.sum')).toHaveText('4');
  await expect(card.locator('tbody tr').nth(2).locator('.sum')).toHaveText('7');

  // The next hole's order follows the previous hole (경기규칙 제14조).
  await page.locator('#next-hole').click();
  await expect(page.locator('#tee-order')).toHaveText('이 홀 치는 순서: 김 → 2번');

  expect(requests).toEqual([]);
  expect(await page.evaluate(() => ({
    keys: Object.keys(localStorage),
    sessionStorage: sessionStorage.length,
    cookies: document.cookie,
  }))).toEqual({ keys: [STORAGE_KEY], sessionStorage: 0, cookies: '' });
  expect(await page.evaluate(async () => (await indexedDB.databases()).length)).toBe(0);
});

test('sets up players, venue and courses, and folds the setup once scores exist', async ({ page }) => {
  await page.goto('/');
  await players(page, 3, ['김', '이', '박']);
  const venue = page.getByLabel('구장 이름');
  await venue.fill('탄천 파크골프장');
  await venue.blur();
  await expect(page.locator('#venue-name')).toHaveText('탄천 파크골프장');
  await page.getByRole('button', { name: '27홀', exact: true }).click();
  await expect(page.locator('#hole-tabs .tab-row')).toHaveCount(3);
  await page.getByRole('button', { name: '1번째 코스 C', exact: true }).click();
  await page.getByRole('button', { name: '2번째 코스 D', exact: true }).click();
  const third = page.getByLabel('3번째 코스 이름');
  await third.fill('가람');
  await third.blur();
  await expect(page.locator('#hole-title')).toHaveText('C코스 1번 홀');
  await expect(page.locator('#hole-course')).toHaveClass(/course-c/);
  await expect(page.locator('#hole-tabs .tab-row').nth(2)).toContainText('가람');

  await key(page, 3);
  await expect(page.locator('#setup-body')).toBeHidden();
  await expect(page.locator('#setup-line')).toHaveText('3명 · 27홀 (C코스·D코스·가람코스) · 탄천 파크골프장');
  await page.locator('#setup-toggle').click();
  await expect(page.locator('#setup-body')).toBeVisible();
});

test('asks before fewer players or courses remove scores', async ({ page }) => {
  await page.goto('/');
  await players(page, 3);
  await key(page, 3);
  await key(page, 4);
  await key(page, 5);
  await page.locator('#setup-toggle').click();

  page.once('dialog', (dialog) => dialog.dismiss());
  await page.getByRole('button', { name: '2명', exact: true }).click();
  await expect(page.locator('#players .player')).toHaveCount(3);
  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: '2명', exact: true }).click();
  await expect(page.locator('#players .player')).toHaveCount(2);

  await page.locator('#hole-tabs button[data-hole="9"]').click();
  await key(page, 4);
  page.once('dialog', (dialog) => dialog.dismiss());
  await page.getByRole('button', { name: '9홀', exact: true }).click();
  await expect(page.locator('#hole-tabs .tab-row')).toHaveCount(2);
  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: '9홀', exact: true }).click();
  await expect(page.locator('#hole-tabs .tab-row')).toHaveCount(1);
  await expect(page.locator('#hole-title')).toHaveText('A코스 9번 홀');
});

test('picks a par per hole and points out a course that is not the standard par 33', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.scorecard').first().locator('.par-note')).toContainText('표준 9홀은 Par 33');
  const pars = [3, 4, 3, 4, 3, 4, 3, 4, 5];
  for (const [i, par] of pars.entries()) {
    await page.locator(`#hole-tabs button[data-hole="${i}"]`).click();
    await page.getByRole('radio', { name: `파${par}`, exact: true }).click();
  }
  const card = page.locator('.scorecard').first();
  await expect(card.locator('caption')).toContainText('Par 33');
  await expect(card.locator('.par-note')).toHaveCount(0);

  // Arrow keys move the par selection.
  const radios = page.locator('.par-pick button');
  await page.getByRole('radio', { name: '파5', exact: true }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('radio', { name: '파3', exact: true })).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByRole('radio', { name: '파3', exact: true })).toBeFocused();
  await expect(radios.nth(0)).toHaveAttribute('tabindex', '0');
});

test('moves from the last hole of a course to the next course and jumps from the scorecard', async ({ page }) => {
  await page.goto('/');
  await page.locator('#hole-tabs button[data-hole="8"]').click();
  await expect(page.locator('#hole-title')).toHaveText('A코스 9번 홀');
  await expect(page.locator('#next-hole')).toHaveText('B코스 1번 ▶');
  await page.locator('#next-hole').click();
  await expect(page.locator('#hole-title')).toHaveText('B코스 1번 홀');
  await page.getByRole('button', { name: 'B코스 9번 홀로 가기' }).click();
  await expect(page.locator('#next-hole')).toBeDisabled();
  await page.getByRole('button', { name: 'A코스 1번 홀로 가기' }).click();
  await expect(page.locator('#prev-hole')).toBeDisabled();
});

test('corrects a player out of turn and clears one score', async ({ page }) => {
  await page.goto('/');
  await players(page, 2);
  await key(page, 3);
  await key(page, 4);
  await row(page, 0).locator('.player-pick').click();
  await expect(row(page, 0)).toHaveClass(/selected/);
  await key(page, 2);
  await expect(row(page, 0).locator('.player-score')).toHaveText('2');
  await row(page, 1).locator('.player-pick').click();
  await page.locator('#clear-score').click();
  await expect(row(page, 1).locator('.player-score')).toHaveText('–');
  await expect(row(page, 1)).toHaveClass(/selected/);
  await expect(page.locator('#results .ranking')).toHaveCount(0);
});

test('keeps a penalty noted before the shots out of the total until the shots are entered', async ({ page }) => {
  await page.goto('/');
  await row(page, 0).locator('.penalty').click();
  await expect(row(page, 0).locator('.player-detail')).toHaveText('벌타 1 · 타수를 누르세요');
  await expect(total(page, 0)).toHaveText('0');
  await key(page, 2);
  await expect(row(page, 0).locator('.player-score')).toHaveText('4');
  await expect(total(page, 0)).toHaveText('4');
});

test('keeps the round after reload and starts a new one with the same setup on request', async ({ page }) => {
  await page.goto('/');
  await players(page, 2, ['김', '이']);
  await key(page, 3);
  await key(page, 4);
  await page.locator('#hole-tabs button[data-hole="4"]').click();
  await page.reload();
  await expect(page.locator('#hole-title')).toHaveText('A코스 5번 홀');
  await expect(total(page, 1)).toHaveText('4');

  page.once('dialog', (dialog) => dialog.dismiss());
  await page.locator('#new-round').click();
  await expect(total(page, 1)).toHaveText('4');

  page.once('dialog', (dialog) => dialog.accept());
  await page.locator('#new-round').click();
  await expect(total(page, 1)).toHaveText('0');
  await expect(page.locator('#hole-title')).toHaveText('A코스 1번 홀');
  await expect(row(page, 1).locator('.player-name')).toHaveText('이');
  await expect(page.locator('#setup-body')).toBeVisible();
});

test('keeps an unreadable or newer saved value instead of overwriting it', async ({ page }) => {
  await page.goto('/');
  const future = JSON.stringify({ version: 2, note: 'saved by a newer version' });
  await page.evaluate(([k, value]) => localStorage.setItem(k, value), [STORAGE_KEY, future]);
  await page.reload();
  await expect(total(page, 0)).toHaveText('0');
  await expect(page.locator('#save-state')).toContainText('따로 보관');
  // Opening the page alone writes nothing over the stored value.
  expect(await page.evaluate((k) => localStorage.getItem(k), STORAGE_KEY)).toBe(future);
  await page.reload();
  await key(page, 3);
  const stored = await page.evaluate(() => Object.fromEntries(Object.entries(localStorage)));
  expect(Object.entries(stored).filter(([k]) => k.startsWith('park-golf-note:corrupt:')).map(([, v]) => v)).toEqual([future]);
  expect(JSON.parse(stored[STORAGE_KEY]).scores[0][0].shots).toBe(3);
});

test('does not save anything just by opening the page', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#hole-title')).toHaveText('A코스 1번 홀');
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
  await key(page, 3);
  expect(await page.evaluate((k) => localStorage.getItem(k) !== null, STORAGE_KEY)).toBe(true);
});

test('says so when the round cannot be saved', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => { throw new DOMException('denied', 'SecurityError'); };
  });
  await page.goto('/');
  await key(page, 3);
  await expect(page.locator('#save-state')).toContainText('저장할 수 없습니다');
  await expect(total(page, 0)).toHaveText('3');
});

test('offers to continue or replace a round from an earlier day', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [STORAGE_KEY, savedRound('2026-01-01', [3])]);
  await page.reload();
  await expect(page.locator('#stale')).toBeVisible();
  await expect(page.locator('#stale-text')).toContainText('2026년 1월 1일');
  await page.locator('#stale-keep').click();
  await expect(page.locator('#stale')).toBeHidden();
  await expect(total(page, 0)).toHaveText('3');
  await page.reload();
  await expect(page.locator('#stale')).toBeHidden();
  await expect(page.locator('#hole-title')).toHaveText('A코스 2번 홀');
});

test('asks before the earlier-day banner replaces a round', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [STORAGE_KEY, savedRound('2026-01-01', [3])]);
  await page.reload();
  page.once('dialog', (dialog) => dialog.dismiss());
  await page.locator('#stale-new').click();
  await expect(total(page, 0)).toHaveText('3');
  page.once('dialog', (dialog) => dialog.accept());
  await page.locator('#stale-new').click();
  await expect(page.locator('#stale')).toBeHidden();
  await expect(total(page, 0)).toHaveText('0');
  await page.reload();
  await expect(page.locator('#stale')).toBeHidden();
});

test('keeps a round that crosses midnight without the earlier-day banner', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 10, 19, 23, 40) });
  await page.goto('/');
  await key(page, 3);
  await page.locator('#next-hole').click();
  await page.clock.setSystemTime(new Date(2026, 10, 20, 0, 20));
  await page.reload();
  await expect(page.locator('#stale')).toBeHidden();
  await expect(total(page, 0)).toHaveText('3');
  await page.clock.setSystemTime(new Date(2026, 10, 20, 12, 30));
  await page.reload();
  await expect(page.locator('#stale')).toBeVisible();
});

test('follows a round saved in another tab', async ({ context }) => {
  const first = await context.newPage();
  const second = await context.newPage();
  await first.goto('/');
  await second.goto('/');
  await key(first, 4);
  await expect(total(second, 0)).toHaveText('4');
});

test('keeps its round when another tab removes the saved one', async ({ context }) => {
  const first = await context.newPage();
  const second = await context.newPage();
  await first.goto('/');
  await key(first, 3);
  await second.goto('/');
  await expect(total(second, 0)).toHaveText('3');
  await first.evaluate((k) => localStorage.removeItem(k), STORAGE_KEY);
  await expect(second.locator('#save-state')).toContainText('다음 입력 때 다시 저장');
  await second.locator('#next-hole').click();
  const stored = await second.evaluate((k) => JSON.parse(localStorage.getItem(k)!), STORAGE_KEY);
  expect(stored.scores[0][0]).toEqual({ shots: 3, penalties: 0 });
  await expect(second.locator('#save-state')).toContainText('자동 저장');
});

test('announces entries, hole-in-ones and hole changes in one live region', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[aria-live]')).toHaveCount(1);
  await key(page, 3);
  await expect(page.locator('#announce')).toHaveText('A코스 1번 홀 1번 3타');
  await page.locator('#next-hole').click();
  await expect(page.locator('#announce')).toHaveText('A코스 2번 홀, 파3');
  await key(page, 1);
  await expect(page.locator('#announce')).toHaveText('A코스 2번 홀 1번 1타 홀인원');
});

test('sends the round by email through the mail app', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#send-actions')).toBeHidden();
  await key(page, 4);
  const email = page.getByRole('link', { name: '이메일로 보내기' });
  await expect(email).toBeVisible();
  const url = new URL((await email.getAttribute('href'))!);
  expect(url.protocol).toBe('mailto:');
  expect(url.pathname).toBe('');
  expect(url.searchParams.get('subject')).toMatch(/^파크골프 \d{4}년 \d{1,2}월 \d{1,2}일 18홀 4타 \(\+1\)$/);
  expect(url.searchParams.get('body')).toContain('1번 4 - - - - - - - - = 4');
});

test('shares the round with the phone share sheet', async ({ page }) => {
  await page.addInitScript(() => {
    (window as unknown as { shared: unknown[] }).shared = [];
    navigator.share = async (data) => { (window as unknown as { shared: unknown[] }).shared.push(data); };
  });
  await page.goto('/');
  await key(page, 3);
  await page.getByRole('button', { name: '공유하기' }).click();
  const shared = await page.evaluate(() => (window as unknown as { shared: { title: string; text: string }[] }).shared);
  expect(shared).toHaveLength(1);
  expect(shared[0].title).toContain('3타 (E)');
  expect(shared[0].text).toContain('1번 3 - - - - - - - - = 3');
});

test('copies the round when the browser cannot share', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'share', { value: undefined, configurable: true });
  });
  await page.goto('/');
  await key(page, 3);
  await page.getByRole('button', { name: '결과 복사' }).click();
  await expect(page.locator('#send-status')).toContainText('복사했습니다');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('1번: 3타 (E) · 1홀');
});

test('links back to the site and fits a 360px screen', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  await expect(page).toHaveTitle('파크골프 노트');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('파크골프 노트');
  const home = page.locator('a.home-link');
  await expect(home).toBeVisible();
  await expect(home).toHaveAttribute('href', '../../');
  await players(page, 4, ['김철수김철수김철수김', '이영희', '박', '최']);
  await page.getByRole('button', { name: '36홀', exact: true }).click();
  await key(page, 3);
  await key(page, 4);
  await key(page, 10);
  await key(page, 5);
  await expect(page.locator('#results .ranking li').first()).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBe(0);
});
