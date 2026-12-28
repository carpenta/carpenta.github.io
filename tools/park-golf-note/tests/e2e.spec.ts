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

/** Waits for the bundled font: `document.fonts.check()` is true without it, so look at the loaded faces. */
async function fontsReady(page: Page) {
  await expect.poll(() => page.evaluate(() => [...document.fonts].filter((f) => f.family.replace(/["']/g, '') === 'Pretendard' && f.status === 'loaded').map((f) => f.weight).sort())).toEqual(['400', '800']);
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
  await page.getByRole('button', { name: 'A코스 1번 홀로 가기' }).click();
  await expect(page.locator('#prev-hole')).toBeDisabled();
});

test('leads from the setup to the first hole instead of past it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto('/');
  const next = page.locator('#next-hole');
  await expect(next).toHaveText('1번 홀 적기 ▶');
  await players(page, 4, ['김영희', '박철수', '이민수', '최순자']);
  await next.click();
  await expect(page.locator('#hole-title')).toHaveText('A코스 1번 홀');
  await expect(page.locator('#setup-body')).toBeHidden();
  await expect(page.locator('#keypad')).toBeInViewport({ ratio: 1 });
  // From here the same button moves on, scored or not.
  await expect(next).toHaveText('2번 홀 ▶');
  await next.click();
  await expect(page.locator('#hole-title')).toHaveText('A코스 2번 홀');
});

test('leads from the last hole to the results', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto('/');
  await page.getByRole('button', { name: '9홀', exact: true }).click();
  await page.locator('#hole-tabs button[data-hole="8"]').click();
  await key(page, 3);
  const next = page.locator('#next-hole');
  await expect(next).toHaveText('결과 보기 ▶');
  await next.click();
  await expect(page.locator('#results-title')).toBeInViewport({ ratio: 1 });
  await expect(page.locator('#hole-title')).toHaveText('A코스 9번 홀');
  const summary = (await page.locator('.summary').boundingBox())!;
  expect((await page.locator('#results-title').boundingBox())!.y).toBeGreaterThanOrEqual(summary.y + summary.height);
});

for (const [width, height] of [[320, 568], [360, 660], [360, 780], [412, 915]]) {
  test(`keeps names, totals and keys inside their boxes at ${width}×${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    // Four Korean names of the usual three syllables and one longer, over 36 holes, so totals and par differences run to three and two digits.
    await page.addInitScript(([storageKey, value]) => localStorage.setItem(storageKey, value), [STORAGE_KEY, JSON.stringify({
      version: 1, date: '2026-12-28', venue: '', players: ['김영희', '박철수', '이민수', '최순자여사님'],
      courses: ['A', 'B', 'C', 'D'].map((name) => ({ name, pars: [4, 3, 5, 3, 4, 3, 4, 3, 4] })),
      scores: Array.from({ length: 36 }, () => [4, 5, 3, 5].map((shots) => ({ shots, penalties: 0 }))), current: 0, lastEdited: Date.now(),
    })]);
    await page.goto('/');
    await expect(total(page, 1)).toHaveText('180');
    await expect(toPar(page, 1)).toHaveText('+48');
    await fontsReady(page);
    // The drawn text against the box it belongs to. Only the summary cuts a name longer than three syllables (…), to keep its height.
    const spills = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.stat[data-player], .key, .scorecard th, .scorecard td, .analysis th, .analysis td')].flatMap((box) => {
      const range = document.createRange();
      range.selectNodeContents(box);
      const label = box.querySelector<HTMLElement>('.label');
      if (label && label.textContent!.length > 3) range.setStartAfter(label);
      const text = range.getBoundingClientRect();
      const edge = box.getBoundingClientRect();
      const out = text.left < edge.left - .5 || text.right > edge.right + .5 || text.top < edge.top - .5 || text.bottom > edge.bottom + .5;
      return out || box.scrollWidth > box.clientWidth + 1 ? [`${box.className || box.tagName} ${box.textContent}`] : [];
    }));
    expect(spills).toEqual([]);
    // Each total keeps its difference from par on the same line, so the summary is no taller than with one digit.
    for (const p of [0, 1, 2, 3]) {
      const strokes = (await total(page, p).boundingBox())!;
      expect((await toPar(page, p).boundingBox())!.y).toBeLessThan(strokes.y + strokes.height / 2 + 4);
    }
    if (width >= 360) {
      const title = (await page.locator('#hole-title').boundingBox())!;
      const pars = (await page.locator('.par-pick').boundingBox())!;
      expect(pars.y).toBeLessThan(title.y + title.height);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  });
}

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

/** Everything the scorer taps on a hole: the par choice, each player's row and penalty, and every key. */
const holeControls = ['.par-pick button', '#players .player-pick', '#players .penalty', '#keypad .key'];

async function boxes(page: Page, selector: string) {
  return Promise.all((await page.locator(selector).all()).map(async (el) => (await el.boundingBox())!));
}

test.describe('on a phone', () => {
  test.use({ viewport: { width: 375, height: 600 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

  test('enters four players by touch with the hole card and the hole bar on one screen', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: '4명', exact: true }).tap();
    await page.locator('#next-hole').tap();
    await expect(page.locator('#hole-title')).toHaveText('A코스 1번 홀');
    await page.locator('#next-hole').tap();
    await expect(page.locator('#hole-title')).toHaveText('A코스 2번 홀');
    const summary = (await page.locator('.summary').boundingBox())!;
    const bar = (await page.locator('.hole-move').boundingBox())!;
    expect(bar.y + bar.height).toBeCloseTo(600, 0);
    for (const selector of holeControls) {
      for (const box of await boxes(page, selector)) {
        expect(box.y, selector).toBeGreaterThanOrEqual(summary.y + summary.height);
        expect(box.y + box.height, selector).toBeLessThanOrEqual(bar.y);
        expect(box.height, selector).toBeGreaterThanOrEqual(48);
        expect(box.width, selector).toBeGreaterThanOrEqual(44);
      }
    }
    for (const shots of [3, 4, 2, 5]) await page.getByRole('button', { name: `${shots}타`, exact: true }).tap();
    await expect(page.locator('#pad-label')).toHaveText('고칠 사람을 누르세요');
    await expect(total(page, 3)).toHaveText('5');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  });

  test('keeps the end of the page clear of the hole bar', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    const bar = (await page.locator('.hole-move').boundingBox())!;
    const button = (await page.locator('#new-round').boundingBox())!;
    expect(button.y + button.height).toBeLessThanOrEqual(bar.y);
  });

  test('fits a 320px screen with keys still large enough to tap', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto('/');
    await page.getByRole('button', { name: '4명', exact: true }).tap();
    await page.getByRole('button', { name: '36홀', exact: true }).tap();
    await page.getByRole('button', { name: '3타', exact: true }).tap();
    for (const selector of holeControls) {
      for (const box of await boxes(page, selector)) {
        expect(box.height, selector).toBeGreaterThanOrEqual(44);
        expect(box.width, selector).toBeGreaterThanOrEqual(44);
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  });
});

for (const [width, height] of [[375, 553], [390, 664]]) {
  test.describe(`on a short phone screen ${width}×${height}`, () => {
    test.use({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

    test('shows the whole hole card for four players between the summary and the hole bar after moving holes', async ({ page }) => {
      await page.goto('/');
      await players(page, 4, ['김영희', '박철수', '이민수', '최순자']);
      await page.locator('#next-hole').tap();
      const empty = (await page.locator('.summary').boundingBox())!;
      for (const shots of [5, 6, 7, 10]) await page.getByRole('button', { name: `${shots}타`, exact: true }).tap();
      await page.locator('#next-hole').tap();
      await expect(page.locator('#hole-title')).toHaveText('A코스 2번 홀');
      const summary = (await page.locator('.summary').boundingBox())!;
      const bar = (await page.locator('.hole-move').boundingBox())!;
      // The totals keep their height as they grow, so the keypad does not move under the thumb.
      expect(summary.height).toBe(empty.height);
      const below = summary.y + summary.height;
      expect((await page.locator('#hole-title').boundingBox())!.y).toBeGreaterThanOrEqual(below);
      for (const selector of holeControls) {
        for (const box of await boxes(page, selector)) {
          expect(box.y, selector).toBeGreaterThanOrEqual(below);
          expect(box.y + box.height, selector).toBeLessThanOrEqual(bar.y);
          expect(box.height, selector).toBeGreaterThanOrEqual(48);
        }
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    });

    test('keeps the link back to the site visible but away from the top edge', async ({ page }) => {
      await page.goto('/');
      const home = page.locator('a.home-link');
      await expect(home).toBeVisible();
      const box = (await home.boundingBox())!;
      const header = (await page.locator('header.top').boundingBox())!;
      expect(box.y).toBeGreaterThanOrEqual(16);
      // Sits low in the header, not in the top corner, with small text.
      expect(box.y + box.height / 2).toBeGreaterThan(header.y + header.height / 2 + 4);
      expect(await home.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBeLessThanOrEqual(12);
    });
  });
}

test('uses buttons at least 56px tall on a regular phone screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: '2명', exact: true }).click();
  for (const selector of ['#players .player-pick', '#players .penalty', '#keypad .key', '#player-count .btn', '#course-count .btn', '.hole-move .btn']) {
    for (const box of await boxes(page, selector)) expect(box.height, selector).toBeGreaterThanOrEqual(56);
  }
  for (const box of await boxes(page, '.par-pick button')) expect(box.height).toBeGreaterThanOrEqual(48);
});

test('scrolls a hole card to just below the summary, whatever its height', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 553 });
  await page.goto('/');
  const padding = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop));
  const summary = (await page.locator('.summary').boundingBox())!;
  expect(padding).toBeGreaterThanOrEqual(summary.height);
  expect(padding).toBeLessThanOrEqual(summary.height + 8);
});

test('labels are large and dark enough to read in sunlight', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  await page.getByRole('button', { name: '2명', exact: true }).click();
  await key(page, 3);
  await row(page, 1).locator('.penalty').click();
  await key(page, 1);
  const checks = await page.evaluate(() => {
    const rgb = (s: string) => s.match(/[\d.]+/g)!.map(Number);
    const lum = (s: string) => {
      const [r, g, b] = rgb(s).slice(0, 3).map((v) => {
        const c = v / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const background = (el: Element | null): string => {
      while (el) {
        const bg = getComputedStyle(el).backgroundColor;
        if (rgb(bg)[3] !== 0) return bg;
        el = el.parentElement;
      }
      return 'rgb(255, 255, 255)';
    };
    const selectors = [
      '.stat .label', '.tab-no', '.player-name', '.player-detail', '.player-score', '.penalty', '.pad-label', '#keypad .key:not(:disabled)',
      '.tee-order', '.hint', '.choice legend', '.scorecard th[scope="row"]', '.scorecard .mark', '.analysis th[scope="row"]', '.analysis td',
      '.ranking li', '.insights li', '#save-state', '.course-chip', '.tab-course',
    ];
    return selectors.flatMap((selector) => [...document.querySelectorAll(selector)].filter((el) => (el as HTMLElement).offsetParent !== null).map((el) => {
      const style = getComputedStyle(el);
      const [a, b] = [lum(style.color), lum(background(el))].sort((x, y) => y - x);
      return { selector, size: parseFloat(style.fontSize), contrast: (a + 0.05) / (b + 0.05) };
    }));
  });
  expect(checks.length).toBeGreaterThan(30);
  for (const { selector, size, contrast } of checks) {
    expect(size, selector).toBeGreaterThanOrEqual(15);
    expect(contrast, selector).toBeGreaterThanOrEqual(7);
  }
});

test('makes usable keys clearly stronger than disabled ones', async ({ page }) => {
  await page.goto('/');
  const look = (selector: string) => page.locator(selector).first().evaluate((el) => {
    const s = getComputedStyle(el);
    return { opacity: Number(s.opacity), color: s.color };
  });
  const on = await look('#keypad .key[data-shots]');
  await key(page, 3);
  const off = await look('#keypad .key[data-shots]');
  expect(on.opacity).toBe(1);
  expect(off.opacity).toBeLessThanOrEqual(0.5);
  expect(on.color).not.toBe(off.color);
});

test('keeps the screen on while recording when the browser allows it', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { wakeRequests: string[] };
    w.wakeRequests = [];
    Object.defineProperty(Navigator.prototype, 'wakeLock', {
      configurable: true,
      value: { request: async (type: string) => { w.wakeRequests.push(type); return { released: false, release: async () => {}, addEventListener() {} }; } },
    });
  });
  await page.goto('/');
  await expect.poll(() => page.evaluate(() => (window as unknown as { wakeRequests: string[] }).wakeRequests)).toEqual(['screen']);
});

test('works without errors when screen wake is missing or refused', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'wakeLock', { configurable: true, value: undefined });
  });
  await page.goto('/');
  await key(page, 3);
  await expect(total(page, 0)).toHaveText('3');
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'wakeLock', {
      configurable: true,
      value: { request: async () => { throw new DOMException('no', 'NotAllowedError'); } },
    });
  });
  await page.reload();
  await expect(total(page, 0)).toHaveText('3');
});

test('can be added to the home screen', async ({ page, request }) => {
  await page.goto('/');
  const href = await page.locator('link[rel="manifest"]').getAttribute('href');
  expect(href).toBe('./manifest.webmanifest');
  const manifest = await (await request.get(href!)).json();
  expect(manifest).toMatchObject({ name: '파크골프 노트', short_name: '파크골프 노트', lang: 'ko', start_url: './', scope: './', display: 'standalone' });
  for (const icon of [...manifest.icons.map((i: { src: string }) => i.src), 'apple-touch-icon.png']) {
    const response = await request.get(icon);
    expect(response.status(), icon).toBe(200);
    expect(response.headers()['content-type']).toBe('image/png');
  }
});

test('opens and records offline after the first visit', async ({ page, context }) => {
  await page.goto('/');
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('#hole-title')).toHaveText('A코스 1번 홀');
  expect(await page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true);
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('.summary')!).position)).toBe('sticky');
  await key(page, 3);
  await expect(total(page, 0)).toHaveText('3');
  await context.setOffline(false);
});

test('draws in its own font, with the licence beside it, also offline', async ({ page, context, request }) => {
  await page.goto('/');
  await fontsReady(page);
  expect(await page.locator('#hole-title').evaluate((el) => getComputedStyle(el).fontFamily)).toMatch(/^"?Pretendard/);
  const licence = await request.get('/assets/Pretendard-LICENSE.txt');
  expect(await licence.text()).toContain('SIL OPEN FONT LICENSE');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await context.setOffline(true);
  await page.reload();
  await fontsReady(page);
});

test('precaches every built file under the tool path', async ({ request }) => {
  const source = await (await request.get('sw.js')).text();
  for (const file of ['index.html', 'manifest.webmanifest', 'favicon.svg', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png']) {
    expect(source).toContain(`"${file}"`);
  }
  expect(source).toMatch(/"assets\/[^"]+\.js"/);
  expect(source).toMatch(/"assets\/[^"]+\.css"/);
  expect(source).not.toMatch(/"\//);
  expect(source).toMatch(/park-golf-note-[0-9a-f]{12}/);
});

test('offers to reopen when a new version is waiting', async ({ page }) => {
  // The next deploy is the same ./sw.js URL with different bytes, as on GitHub Pages. The preview
  // server reads dist/ from disk and the browser cannot be intercepted for its worker fetch, so the
  // built file is changed in place and restored afterwards.
  const swPath = fileURLToPath(new URL('../dist/sw.js', import.meta.url));
  const original = readFileSync(swPath, 'utf8');
  try {
    await page.goto('/');
    await page.evaluate(async () => { await navigator.serviceWorker.ready; });
    await page.reload();
    const prompt = page.getByRole('button', { name: '새 버전이 있습니다 · 다시 열기' });
    await expect(prompt).toHaveCount(0);
    await key(page, 3);

    writeFileSync(swPath, `${original}\n// next deploy\n`);
    await page.evaluate(async () => { await (await navigator.serviceWorker.getRegistration())!.update(); });
    await expect(prompt).toBeVisible();
    // The prompt does not block the page.
    await page.locator('#next-hole').click();
    await key(page, 4);
    await expect(total(page, 0)).toHaveText('7');

    const reloaded = page.waitForEvent('load');
    await prompt.click();
    await reloaded;
    await expect(total(page, 0)).toHaveText('7');
    expect(await page.evaluate(async () => (await navigator.serviceWorker.getRegistration())!.waiting)).toBeNull();
    await expect(prompt).toHaveCount(0);
  } finally {
    writeFileSync(swPath, original);
  }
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
