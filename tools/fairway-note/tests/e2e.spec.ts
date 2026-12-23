import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { readPng } from './png';
import { SHAPES, type ShapeName } from '../src/icon-set';

const STORAGE_KEY = 'fairway-note:round:v1';
const PREFS_KEY = 'fairway-note:prefs:v1';
const LABEL: Record<string, string> = { driver: '드라이버', approach: '그린까지', second: '세컨', short: '어프로치', putts: '퍼터', ob: 'OB', hazard: '해저드' };
/** The capsules each mode shows, left to right (v28): 기본's three, 상세's four with the middle count split. */
const KEYS = { 기본: ['driver', 'approach', 'putts'], 상세: ['driver', 'second', 'short', 'putts'] } as const;

/** Opens the tool with nothing saved and accepts the course the picker offers (Everis 새별·레이크 by default). */
async function open(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: '이 코스로 시작' }).click();
  await expect(page.locator('#picker')).toBeHidden();
}

/** The courses with holes traced from their hole maps (v40): each one's outlines are a chunk named after it. */
const TRACED = readdirSync(fileURLToPath(new URL('../src/data/traced/', import.meta.url))).map((f) => f.replace(/\.json$/, ''));

/**
 * Starts a round on another course from the picker's search. Since v27 Everis is drawn from OpenStreetMap, so the
 * schematic's own tests run on courses it does not draw (에코랜드, 라온). v40 traces some of those from their hole maps:
 * unless `traced`, their outlines' chunks are answered with no outlines, so the course keeps the schematic (a refused
 * request would log an error, which the page check below fails on). A traced course's drawing waits for its chunk, the
 * drawing behind the picker showing until then: this returns once the new course is drawn.
 */
async function openCourse(page: Page, query: string, name: string, { traced = false } = {}) {
  if (!traced) {
    await page.route(new RegExp(`/assets/(${TRACED.join('|')})-[^/]+\\.js$`), (route) => route.fulfill({ contentType: 'text/javascript', body: 'export default { holes: {} };' }));
    // A worker installed by an earlier load in the test answers the chunk from its cache, which page.route doesn't see;
    // with it unregistered the next load is uncontrolled (the worker never claims a page), so the stub above answers.
    await page.evaluate(async () => {
      for (const r of (await navigator.serviceWorker?.getRegistrations()) ?? []) await r.unregister();
    });
  }
  await page.goto('/');
  await page.getByRole('searchbox', { name: '골프장 검색' }).fill(query);
  await page.locator('#picker-list button', { hasText: name }).click();
  const before = await page.locator('#course').getAttribute('data-key');
  await page.getByRole('button', { name: '이 코스로 시작' }).click();
  await expect(page.locator('#picker')).toBeHidden();
  await expect(page.locator('#course')).not.toHaveAttribute('data-key', before ?? '');
}

const PENALTY = ['ob', 'hazard', 'bunker'];
const modeTab = (page: Page, name: '기본' | '상세') => page.getByRole('button', { name, exact: true });

/**
 * One tap per stroke on a club's + or on a penalty. v39: OB, 벙커 and 해저드 are entered in 상세 only (the user: "ob
 * 해저드 벙커는 상세에서만 입력하면 됨"), so from 기본 a penalty is entered as a player would: 상세, the taps, back to 기본.
 * What 기본 counted before keeps counting (checked on its own below).
 */
async function tap(page: Page, key: string, times = 1) {
  const fromBasic = PENALTY.includes(key) && (await page.locator('#entry').getAttribute('data-mode')) === 'basic';
  if (fromBasic) await modeTab(page, '상세').click();
  for (let i = 0; i < times; i++) await page.getByRole('button', { name: `${LABEL[key]} 하나 더하기` }).click();
  if (fromBasic) await modeTab(page, '기본').click();
}

const count = (page: Page, key: string) => page.locator(`#count-${key}`);
/**
 * A drawn shape's own box (getBoundingClientRect). v39: once the ground is painted the drawing's fills and strokes are
 * clear, and Playwright's boundingBox would widen a shape by its invisible stroke.
 */
const shapeBox = (shape: ReturnType<Page['locator']>) => shape.first().evaluate((el) => {
  const b = el.getBoundingClientRect();
  return { x: b.x, y: b.y, width: b.width, height: b.height };
});
const tab = (page: Page, name: '기록' | '스코어카드' | '지난 라운드') => page.getByRole('tab', { name });
// v39: 다음 홀 is gone ("다음 홀 이동 버튼은 필요 없음"); the switcher's › moves on (saying so when the hole is left
// blank) and, on the last hole, finishes the round, as 다음 홀 did.
const next = (page: Page) => page.locator('#next-hole');
const sideScroll = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const stored = (page: Page) => page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), STORAGE_KEY);
/** A palette token (style.css) as the browser computes it, to compare with an element's computed colour (v19). */
const token = (page: Page, name: string) => page.evaluate((n) => {
  const probe = document.createElement('i');
  probe.style.color = `var(${n})`;
  document.body.append(probe);
  const colour = getComputedStyle(probe).color;
  probe.remove();
  return colour;
}, name);
/**
 * v56 (the user's pick of 시안 C: Range Note's keys on v54's colours): a key as the browser computes it, its face and its
 * ring: the cut edge inside, the seat and its 1px foot outside. What is chosen and a main action: the lighter face and
 * v39's lime edge. A display window set into the glass, darker.
 */
const KEY = 'rgb(33, 55, 41)';
const KEY_ON = 'rgb(44, 72, 54)';
const SEAT = 'rgba(0, 0, 0, 0.55) 0px 0px 0px 1px, rgba(0, 0, 0, 0.3) 0px 1px 0px 1px';
const KEY_RING = `rgba(255, 255, 255, 0.1) 0px 0px 0px 1px inset, ${SEAT}`;
const KEY_ON_RING = `rgb(196, 224, 79) 0px 0px 0px 1px inset, ${SEAT}`;
const WINDOW = 'rgba(4, 12, 8, 0.78)';

async function showCard(page: Page) {
  await tab(page, '스코어카드').click();
  await expect(page.locator('#card-view')).toBeVisible();
}

/** Opens hole `index` from 스코어카드: the hole's column opens it in 기록 in one tap (v23). */
async function pickHole(page: Page, index: number) {
  await showCard(page);
  await page.locator(`#scorecard button[data-hole="${index}"]`).click();
  await expect(page.locator('#entry')).toBeVisible();
  // The hole by its number and the button's name: the words beside the number may shorten to 번 on a narrow screen
  // (v25, tested on their own).
  await expect(page.locator('#hole-n')).toHaveText(String(index + 1));
  await expect(page.locator('#hole-btn')).toHaveAttribute('aria-label', new RegExp(`^${index + 1}번 홀, `));
}

async function showEntry(page: Page) {
  await tab(page, '기록').click();
  await expect(page.locator('#entry')).toBeVisible();
}

/** Opens the menu, and one of its items when given (새 라운드, 결과 보내기, 백업과 복원, 앱 정보 …). */
async function menu(page: Page, item?: string) {
  await page.getByRole('button', { name: '메뉴' }).click();
  await expect(page.locator('#menu')).toBeVisible();
  if (item) {
    await page.locator('#menu .mi', { hasText: item }).click();
    await expect(page.locator('#menu .mi', { hasText: item })).toHaveAttribute('aria-expanded', 'true');
  }
}

async function closeMenu(page: Page) {
  await page.locator('#menu-close').click();
  await expect(page.locator('#menu')).toBeHidden();
}

const oldRound = (holes: Record<number, Record<string, number>>, extra: Record<string, unknown> = {}) => {
  const list = Array.from({ length: 18 }, (_, i) => ({ par: 4, driver: 0, approach: 0, putts: 0, ob: 0, mulligan: 0, ...holes[i] }));
  return JSON.stringify({ version: 1, date: '2026-01-01', current: 1, holes: list, ...extra });
};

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

test('counts each club with one tap and totals the round without network or other storage', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if ((url.hostname !== '127.0.0.1' && url.hostname !== 'localhost') || request.method() !== 'GET' || request.postData()) requests.push(request.url());
  });
  await open(page);
  await expect(page.locator('#hole-title')).toHaveText('1번 홀');
  await expect(page.locator('#hole-par')).toHaveText('Par 4');
  await expectQuiet(page, 4);
  // The progress chips ("1홀", "이븐") show once a hole is finished.
  await expect(page.locator('#prog-n')).toBeHidden();
  await expect(page.locator('#prog-p')).toBeHidden();

  await tap(page, 'driver');
  await tap(page, 'approach');
  await tap(page, 'putts', 2);
  await expect(count(page, 'driver')).toHaveText('1');
  await expect(count(page, 'putts')).toHaveText('2');
  await expect(page.locator('#hole-strokes')).toHaveText('4');
  await expect(page.locator('#hole-name')).toHaveText('Par');
  await expect(page.locator('#prog-n')).toHaveText('1홀까지');
  await expect(page.locator('#prog-p')).toHaveText('파 대비 이븐');

  await next(page).click();
  await expect(page.locator('#hole-title')).toHaveText('2번 홀');
  await tap(page, 'driver', 2);
  await tap(page, 'ob');
  await tap(page, 'approach');
  await tap(page, 'putts', 3);
  await page.getByRole('button', { name: '퍼터 하나 빼기' }).click();
  await expect(page.locator('#hole-strokes')).toHaveText('6');
  // v39: the badge says the score against par (+2), as a card writes it; its spoken name keeps the whole word.
  await expect(page.locator('#hole-name')).toHaveText('+2');
  await expect(page.locator('#badge')).toHaveAttribute('aria-label', '이 홀 6타 더블 보기');
  const [word, ring] = [(await page.locator('#hole-name').boundingBox())!, (await page.locator('#badge').boundingBox())!];
  expect(word.width).toBeLessThanOrEqual(ring.width - 12);

  await next(page).click();
  await expect(page.locator('#hole-par')).toHaveText('Par 5');
  await tap(page, 'driver');
  await tap(page, 'approach', 2);
  await tap(page, 'putts');
  await expect(page.locator('#hole-name')).toHaveText('−1');
  await expect(page.locator('#prog-n')).toHaveText('3홀까지');
  await expect(page.locator('#prog-p')).toHaveText('파 대비 +1');
  await expect(page.locator('#prog-p')).not.toHaveClass(/under/);

  await showCard(page);
  await expect(page.locator('#sum-strokes')).toHaveText('14');
  await expect(page.locator('#sum-topar')).toHaveText('+1');
  await expect(page.locator('#sum-putts')).toHaveText('5');
  await expect(page.locator('#sum-ob')).toHaveText('1');
  await expect(page.locator('#tot-holes')).toHaveText('3홀');
  await expect(page.locator('#scorecard [data-hole="1"] .c-score .m')).toHaveAttribute('data-mark', 'double');

  expect(requests).toEqual([]);
  expect(await page.evaluate(() => ({ keys: Object.keys(localStorage).sort(), sessionStorage: sessionStorage.length, cookies: document.cookie })))
    .toEqual({ keys: [PREFS_KEY, STORAGE_KEY].sort(), sessionStorage: 0, cookies: '' });
  expect(await page.evaluate(async () => (await indexedDB.databases()).length)).toBe(0);
});

test('shows the hole score in the badge on map glass, its mark kept but not drawn (v39), red under par, and marks a birdie once', async ({ page }) => {
  await open(page);
  const mark = page.locator('#bmark');
  const shape = page.locator('#bm');
  const badge = page.locator('#badge');
  await tap(page, 'driver');
  await tap(page, 'approach');
  await tap(page, 'putts', 2);
  await expect(mark).toHaveAttribute('data-mark', 'par');
  await expect(badge).toHaveAttribute('data-tone', 'par');
  await expect(shape.locator('*')).toHaveCount(0);
  await tap(page, 'approach');
  await expect(mark).toHaveAttribute('data-mark', 'bogey');
  await expect(shape.locator('rect')).toHaveCount(1);
  await expect(page.locator('#hole-name')).toHaveText('+1');
  for (let i = 0; i < 2; i++) await page.getByRole('button', { name: '그린까지 하나 빼기' }).click();
  await expect(page.locator('#hole-strokes')).toHaveText('3');
  await expect(mark).toHaveAttribute('data-mark', 'birdie');
  await expect(shape.locator('circle')).toHaveCount(1);
  await expect(badge).toHaveClass(/celebrate/);
  // v39: the badge keeps one ground whatever the score (map glass until v55; v56 a window set into the glass), and no
  // scorecard mark rings the number (the user: "숫자에 Border 를 억지스럽게 씌우지 말아줘"); under par the number turns a light red.
  expect(await badge.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(WINDOW);
  expect(await page.locator('#hole-strokes').evaluate((el) => getComputedStyle(el).color)).toBe('rgb(255, 154, 143)');
  await expect(shape).toBeHidden();
  await page.getByRole('button', { name: '퍼터 하나 빼기' }).click();
  await expect(mark).toHaveAttribute('data-mark', 'eagle');
  await expect(shape.locator('circle')).toHaveCount(2);
  await expect(page.locator('#hole-name')).toHaveText('−2');
  await expect(badge).toHaveAttribute('aria-label', '이 홀 2타 이글');
  // Back to par and under again: the moment plays again.
  await tap(page, 'putts', 2);
  await expect(badge).toHaveClass(/settle/);
  await page.getByRole('button', { name: '퍼터 하나 빼기' }).click();
  await expect(mark).toHaveAttribute('data-mark', 'birdie');
  await expect(badge).toHaveClass(/celebrate/);
});

// v39: the user, "ob 해저드 벙커는 상세에서만 입력하면 됨": 기본 shows the three capsules alone, 상세 the penalties.
test('enters OB, 벙커 and 해저드 in 상세 only, and what 기본 counted still counts (v39)', async ({ page }) => {
  await open(page);
  await expect(page.locator('#entry')).toHaveAttribute('data-mode', 'basic');
  await expect(page.locator('#pens')).toBeHidden();
  for (const name of ['OB', '벙커', '해저드']) await expect(page.getByRole('button', { name: `${name} 하나 더하기` })).toHaveCount(0);
  await detailMode(page);
  await expect(page.locator('#pens')).toBeVisible();
  for (const name of ['OB', '벙커', '해저드']) await expect(page.getByRole('button', { name: `${name} 하나 더하기` })).toBeVisible();
  // A penalty from an older round (or put in before v39) keeps counting in 기본, and 상세 can take it off: a long press
  // on OB and 0 (v39: 상세 has no 빼기).
  await tap(page, 'driver');
  await tap(page, 'ob');
  await modeTab(page, '기본').click();
  await expect(page.locator('#pens')).toBeHidden();
  await expect(page.locator('#hole-strokes')).toHaveText('2');
  await modeTab(page, '상세').click();
  await longPressPen(page, 'ob');
  await page.getByRole('button', { name: '0번', exact: true }).click();
  await expect(page.locator('#hole-strokes')).toHaveText('1');
});

// v39 (the user's call): 상세 has no 빼기, which re-spread the row under the finger when it came in; 되돌리기 (v51: at
// the card's tab row) takes back the last tap, and a long press on the penalty sets its count (0 … 5+).
test('adds a penalty stroke for each OB or hazard, and takes them back with 되돌리기 or a long press', async ({ page }) => {
  await open(page);
  // v39: penalties are entered in 상세 (the test above); the rest of the round is the same there.
  await detailMode(page);
  await tap(page, 'driver');
  await tap(page, 'ob');
  await expect(page.locator('#stake-ob .pen-count')).toHaveText('1');
  await expect(page.locator('#hole-strokes')).toHaveText('2');
  // No 빼기 for it, by name or in sight.
  for (const name of ['OB', '해저드', '벙커', '벌타']) await expect(page.getByRole('button', { name: `${name} 하나 빼기` })).toHaveCount(0);
  await expect(page.locator('#pen-undo')).toBeHidden();
  await tap(page, 'hazard', 2);
  await expect(page.locator('#hole-strokes')).toHaveText('4');
  // 되돌리기 takes back the last tap only: one 해저드.
  await page.getByRole('button', { name: '되돌리기' }).click();
  await expect(page.locator('#stake-hazard .pen-count')).toHaveText('1');
  await expect(page.locator('#hole-strokes')).toHaveText('3');
  // A long press and 0 takes off the other 해저드, then the OB added before them.
  await longPressPen(page, 'hazard');
  await page.getByRole('button', { name: '0번', exact: true }).click();
  await expect(page.locator('#stake-hazard .pen-count')).toHaveClass(/zero/);
  await longPressPen(page, 'ob');
  await page.getByRole('button', { name: '0번', exact: true }).click();
  await expect(page.locator('#hole-strokes')).toHaveText('1');
  await tap(page, 'hazard');
  await tap(page, 'putts');
  await next(page).click();
  expect((await stored(page)).holes[0]).toEqual({ par: 4, driver: 1, approach: 0, putts: 1, ob: 0, hazard: 1, mulligan: 0, bunker: 0 });
  await showCard(page);
  await expect(page.locator('#sum-hazard')).toHaveText('1');
  // The page speaks 해요체 (v29); the outgoing report keeps its formal sentence.
  await expect(page.locator('#analysis')).toContainText('해저드 1회로 벌타 1타가 더해졌어요.');
});

test('records the tee shot on the 상세 pad as the first drive’s detail', async ({ page }) => {
  await open(page);
  await expect(page.locator('#detail')).toBeHidden();
  // 상세, its one-time tip on 세컨 and 어프로치 put away (v28): it covers the capsules' middle until then.
  await detailMode(page);
  await expect(page.getByRole('button', { name: '상세', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#tee-val')).toHaveText('선택 안 함');
  // A tee result with no drive counted yet counts the tee shot.
  await page.getByRole('button', { name: '우', exact: true }).click();
  await expect(count(page, 'driver')).toHaveText('1');
  await expect(page.locator('#tee-val')).toHaveText('우');
  await expect(page.getByRole('button', { name: '우', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: '많이 우' }).click();
  await expect(page.locator('#tee-val')).toHaveText('많이 우');
  await expect(page.getByRole('button', { name: '우', exact: true })).toHaveAttribute('aria-pressed', 'false');
  await page.getByRole('button', { name: '길게', exact: true }).click();
  await expect(page.locator('#tee-val')).toHaveText('길게');
  // One 미스샷 chip steps 헛스윙 → 뒤땅/토핑 → none.
  const miss = page.locator('#tee-miss');
  await expect(miss).toHaveText('미스샷');
  await miss.click();
  await expect(miss).toHaveText('헛스윙');
  await expect(miss).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#tee-val')).toHaveText('헛스윙');
  await miss.click();
  await expect(miss).toHaveText('뒤땅/토핑');
  await expect(page.locator('#tee-val')).toHaveText('뒤땅/토핑');
  await miss.click();
  await expect(miss).toHaveText('미스샷');
  await expect(miss).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('#tee-val')).toHaveText('선택 안 함');
  await expect(count(page, 'driver')).toHaveText('1');
  await page.getByRole('button', { name: '페어웨이' }).click();
  // 상세 splits the middle count (v28): the second shot is a 세컨.
  await tap(page, 'second');
  await tap(page, 'putts', 2);
  expect((await stored(page)).holes[0].tags).toEqual({ driver: ['fairway'] });
  // The penalties stay under the pad in 상세, with no 빼기 beside them (v39).
  await tap(page, 'ob');
  await expect(page.locator('#stake-ob .pen-count')).toHaveText('1');
  await expect(page.locator('#pen-undo')).toBeHidden();
  await next(page).click();
  await next(page).click();
  await next(page).click();
  await expect(page.locator('#hole-par')).toHaveText('Par 3');
  await expect(page.getByRole('button', { name: '온그린' })).toBeVisible();
  await showCard(page);
  const body = new URL(await page.locator('#send-email').getAttribute('href') as string).searchParams.get('body')!;
  expect(body).toContain('1번 Par4: 5타 (+1) 드1 그1(세1 어0) 퍼2 OB 1 · 드 페어웨이');
  await expect(page.locator('#analysis .details')).toContainText('티샷: 페어웨이 1');
});

test('switches between 스코어카드 and 기록 with the tabs and arrow keys', async ({ page }) => {
  await open(page);
  const card = tab(page, '스코어카드');
  const entry = tab(page, '기록');
  await expect(entry).toHaveAttribute('aria-selected', 'true');
  await expect(card).toHaveAttribute('aria-controls', 'card-view');
  await expect(page.locator('#card-view')).toBeHidden();
  await card.click();
  await expect(page.locator('#entry')).toBeHidden();
  // 스코어카드 opens on its tables (v26: the analysis is behind 분석, beside them).
  await expect(page.locator('#scorecard')).toBeVisible();
  await card.focus();
  await page.keyboard.press('ArrowRight');
  await expect(entry).toBeFocused();
  await expect(page.locator('#entry')).toBeVisible();
  await page.keyboard.press('Home');
  await expect(card).toBeFocused();
  await expect(page.locator('#card-view')).toBeVisible();
  await page.keyboard.press('End');
  await expect(page.locator('#hist-view')).toBeVisible();
  await expect(tab(page, '지난 라운드')).toBeFocused();
  // The arrows go round the three tabs.
  await page.keyboard.press('ArrowRight');
  await expect(card).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('#hist-view')).toBeVisible();
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('#entry')).toBeVisible();
  await expect(card).toHaveAttribute('tabindex', '-1');
  // 기록 carries no version since v29: it lives under 앱 정보.
  await expect(page.locator('#app-version')).toHaveCount(0);
});

test('opens a hole from the scorecard in 기록, and shows the current one', async ({ page }) => {
  await open(page);
  await showCard(page);
  // Nothing recorded: a first-run line with a way to the hole, and blank cells, not dashes.
  await expect(page.locator('#sh-empty')).toBeVisible();
  await expect(page.locator('#sc-hero')).toBeHidden();
  await expect(page.locator('#scorecard [data-hole="0"] .c-score')).toHaveText('');
  await expect(page.locator('#scorecard [data-hole="0"]')).toHaveClass(/cur/);
  // Each hole's column is its own button (v23): one tap opens that hole in 기록, no hole strip on the way.
  const twelve = page.getByRole('button', { name: /^12번 홀로 가기, Par \d, 기록 없음$/ });
  await twelve.click();
  await expect(page.locator('#entry')).toBeVisible();
  await expect(page.locator('#strip')).toBeHidden();
  await expect(page.locator('#hole-title')).toHaveText('12번 홀');
  await showCard(page);
  await expect(page.locator('#scorecard [data-hole="11"]')).toHaveClass(/cur/);
  await expect(page.locator('#scorecard [data-hole="11"]')).toHaveAttribute('aria-current', 'true');
  await expect(page.locator('#scorecard [data-hole="0"]')).not.toHaveClass(/cur/);
  await page.getByRole('button', { name: '12번 홀 기록하기' }).click();
  await expect(page.locator('#entry')).toBeVisible();
  // Once a hole is finished the hero shows the round so far.
  await tap(page, 'driver');
  await tap(page, 'putts', 2);
  await next(page).click();
  await showCard(page);
  await expect(page.locator('#sc-hero')).toBeVisible();
  await expect(page.locator('#sh-sub')).toHaveText('18홀 중 1홀 기록');
});

test('keeps mulligans, the course and the version in the menu, one panel open at a time', async ({ page }) => {
  await open(page);
  await menu(page);
  await expect(page.locator('#menu-version')).toHaveText('v64');
  await expect(page.locator('#course-name')).toHaveText('에버리스 골프리조트 새별·레이크');
  // Every row is at least 48px; an item with a panel opens it and closes the one open before. Since v36 멀리건 counts
  // on its own row, with no panel.
  for (const item of await page.locator('#menu .mi').all()) expect((await item.boundingBox())!.height).toBeGreaterThanOrEqual(48);
  await page.locator('#menu .mi', { hasText: '앱 정보' }).click();
  await expect(page.locator('#mp-about')).toContainText('Fairway Note v64');
  // 앱 정보 says which holes are drawn from OpenStreetMap, with its credit (v27).
  await expect(page.locator('#mp-about .ab-foot a')).toHaveAttribute('href', OSM_COPYRIGHT);
  await expect(page.locator('#mp-about .ab-foot a')).toHaveText('© OpenStreetMap 기여자, ODbL');
  // And the way back to the site, here since v37 (홈 stays in the app).
  await expect(page.locator('#mp-about .ab-site a')).toHaveAttribute('href', '../../');
  await page.locator('#menu .mi', { hasText: '결과 보내기' }).click();
  await expect(page.locator('#mp-about')).toBeHidden();
  await expect(page.locator('#mp-send')).toBeVisible();
  await page.getByRole('button', { name: '멀리건 하나 더하기' }).click();
  await expect(page.locator('#mulligan-count')).toHaveText('1');
  await expect(page.locator('#mulligan-title')).toHaveText('1번 홀 멀리건');
  await closeMenu(page);
  // A mulligan alone does not record the hole.
  await expect(page.locator('#badge')).toHaveAttribute('data-tone', 'none');
  expect((await stored(page)).holes[0].mulligan).toBe(1);
});

test('changes pars in 파 수정 on the scorecard, one tap per step from 3 to 5', async ({ page }) => {
  await open(page);
  await tap(page, 'driver');
  await tap(page, 'putts', 2);
  await showCard(page);
  const edit = page.getByRole('button', { name: '파 수정' });
  await edit.click();
  await expect(page.locator('#edit-hint')).toBeVisible();
  await expect(page.getByRole('button', { name: '완료' })).toBeVisible();
  // While editing, a hole's column steps its par instead of opening the hole (v23): the same columns as before, so
  // nothing moves; each is as tall as the table and at least 24px wide (WCAG 2.5.8), its par cell marked as a key.
  const first = page.locator('#scorecard [data-hole="0"]');
  const par = first.locator('.c-par');
  await expect(page.locator('#scorecard button[data-hole]')).toHaveCount(18);
  await expect(first).toHaveAccessibleName('1번 홀 Par 4, 누르면 바뀜');
  const box = (await first.boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(100);
  expect(box.width).toBeGreaterThanOrEqual(24);
  await first.click();
  await expect(page.locator('#card-view')).toBeVisible();
  await expect(par).toHaveText('5');
  await expect(par).toHaveClass(/changed/);
  await expect(first).toBeFocused();
  await expect(page.locator('#announce')).toHaveText('1번 홀 Par 5');
  // 3 strokes on a par 5 is an eagle now.
  await expect(first.locator('.m')).toHaveAttribute('data-mark', 'eagle');
  await first.click();
  await expect(par).toHaveText('3');
  await first.click();
  await expect(par).toHaveText('4');
  await expect(par).not.toHaveClass(/changed/);
  await first.click();
  await first.click();
  await expect(par).toHaveText('3');
  await page.getByRole('button', { name: '완료' }).click();
  await expect(page.locator('#edit-hint')).toBeHidden();
  await expect(page.locator('#scorecard [data-hole="0"] .c-par')).toHaveText('3');
  expect((await stored(page)).holes[0].par).toBe(3);
  await showEntry(page);
  await expect(page.locator('#hole-par')).toHaveText('Par 3');
  await expect(page.locator('#hole-name')).toHaveText('Par');
});

test('moves the round to another course from the menu, keeping its strokes', async ({ page }) => {
  await open(page);
  await tap(page, 'driver');
  await tap(page, 'putts', 2);
  await menu(page, '코스 바꾸기');
  await page.getByRole('button', { name: '다른 코스 고르기' }).click();
  await expect(page.locator('#picker-title')).toHaveText('코스 바꾸기');
  await expect(page.locator('#picker-title')).not.toHaveAttribute('lang', /./);
  // Lake first, then Saebyul: hole 3 becomes 레이크 3, a par 4.
  await page.locator('#picker-chosen').getByRole('radio', { name: '레이크' }).first().click();
  await page.locator('#picker-chosen').getByRole('radio', { name: '새별' }).nth(1).click();
  await page.getByRole('button', { name: '이 코스로 바꾸기' }).click();
  await expect(page.locator('#picker')).toBeHidden();
  await expect(page.locator('#course-name')).toHaveText('에버리스 골프리조트 레이크·새별');
  expect((await stored(page)).holes[0]).toMatchObject({ driver: 1, putts: 2 });
  expect((await stored(page)).holes[2].par).toBe(4);
  await expect(page.locator('#announce')).toContainText('레이크·새별');
  // The picker is the plain one again next time.
  await menu(page, '새 라운드');
  await page.locator('#new-round').click();
  await expect(page.locator('#picker-title')).toHaveText('Course');
  await expect(page.locator('#picker-title')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('button', { name: '이 코스로 시작' })).toBeVisible();
});

test('draws the hole behind the screen by its par, new for each hole', async ({ page }) => {
  // The schematic, on a course OpenStreetMap does not draw (v27): 에코랜드 와일드·비치힐스.
  await openCourse(page, '에코랜드', '에코랜드 골프클럽');
  const course = page.locator('#course');
  await expect(course).toHaveAttribute('data-art', 'schematic');
  await expect(course.locator('.fairway')).toHaveCount(1);
  await expect(course.locator('.flag')).toHaveCount(1);
  const greenD = async () => course.locator('.green').getAttribute('d');
  const first = await greenD();
  await page.getByRole('button', { name: '다음 홀로 이동' }).click();
  expect(await greenD()).not.toBe(first);
  await page.getByRole('button', { name: '다음 홀로 이동' }).click();
  await page.getByRole('button', { name: '다음 홀로 이동' }).click();
  await expect(page.locator('#hole-par')).toHaveText('Par 3');
  await expect(course.locator('.fairway')).toHaveCount(0);
  // 에코랜드 publishes this par 3's length. Its "넓은 연못" names no place, so no pond is drawn.
  await expect(page.locator('#hole-distance')).toHaveText('화이트 145 m');
  await expect(course.locator('.water')).toHaveCount(0);
  // 비치힐스 8 is an island green by the course's own guide: water round the green.
  await showCard(page);
  await pickHole(page, 16);
  await expect(page.locator('#hole-notes li')).toContainText(['아일랜드 홀']);
  await expect(course.locator('.water')).toHaveCount(1);
  // The tee box sits in the band between the chips and the sheet, in sight (v33: v14 put it behind 다음 홀, where the
  // card hid it).
  for (const index of [0, 1, 3]) {
    await pickHole(page, index);
    // v39: once painted, the drawing's tee is clear (the canvas paints it) and its 1px stroke transparent; its shape is
    // measured (getBoundingClientRect), not the box Playwright widens by that invisible stroke.
    await expect(course).toHaveClass(/painted/);
    const tee = await course.locator('.tee').evaluate((el) => {
      const b = el.getBoundingClientRect();
      return { x: b.x, y: b.y, width: b.width, height: b.height };
    });
    const chips = await rect(page, '#hole-info');
    const sheet = await rect(page, '#sheet');
    expect(tee.y, `hole ${index + 1}`).toBeGreaterThanOrEqual(chips.y + chips.height);
    expect(tee.y + tee.height, `hole ${index + 1}`).toBeLessThanOrEqual(sheet.y);
    expect(tee.x, `hole ${index + 1}`).toBeGreaterThanOrEqual(sheet.x);
  }
});

/** Points of each drawn bunker or pond outline that fall on the green with its fringe, or on the flag (v22): none should. */
function offGreen(): string[] {
  const svg = document.querySelector<SVGSVGElement>('#course')!;
  const fringe = svg.querySelector<SVGPathElement>('.a-fringe')!;
  const box = svg.querySelector<SVGGraphicsElement>('.flag')?.getBBox();
  const pt = svg.createSVGPoint();
  const found: string[] = [];
  // v31: a bunker is its sand alone (the lip went with the drawing's light).
  for (const edge of svg.querySelectorAll<SVGPathElement>('.bunker .a-sand, .pond .water')) {
    const what = edge.closest('g')!.getAttribute('class');
    const len = edge.getTotalLength();
    for (let i = 0; i < 64; i++) {
      const p = edge.getPointAtLength((len * i) / 64);
      pt.x = p.x;
      pt.y = p.y;
      if (fringe.isPointInFill(pt)) found.push(`${what} on the green at ${Math.round(p.x)},${Math.round(p.y)}`);
      if (box && p.x > box.x && p.x < box.x + box.width && p.y > box.y && p.y < box.y + box.height) found.push(`${what} on the flag`);
    }
  }
  return found;
}

for (const [width, height] of [[390, 844], [375, 667]]) {
  test(`draws only the bunkers and water a hole note names, off the green and its flag, and says so in 홀 안내 at ${width}×${height} (v22)`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    // The schematic, on a course OpenStreetMap does not draw (v27): 라온 스톤·레이크.
    await openCourse(page, '라온', '라온 골프클럽');
    const course = page.locator('#course');
    await expect(course).toHaveAttribute('data-art', 'schematic');
    // 스톤 2 ("약한 오르막, 짧은 파4, 좌우 숲") names neither: nothing drawn, and 홀 안내 says only that the drawing is
    // approximate (v31: a schematic hole always says so).
    await pickHole(page, 1);
    await expect(course.locator('.bunker')).toHaveCount(0);
    await expect(course.locator('.water')).toHaveCount(0);
    await page.locator('#info-btn').click();
    await expect(page.locator('#hole-pop')).toBeVisible();
    await expect(page.locator('#hi-art')).toHaveText('그림은 Par와 거리로 그린 대략적인 모양이에요.');
    await page.keyboard.press('Escape');
    // 스톤 4 ("내리막, 그린 주변 벙커 3개"): three bunkers round the par 3 green.
    await pickHole(page, 3);
    await expect(course.locator('.bunker')).toHaveCount(3);
    await expect(course.locator('.water')).toHaveCount(0);
    expect(await page.evaluate(offGreen)).toEqual([]);
    await page.locator('#info-btn').click();
    await expect(page.locator('#hi-art')).toBeVisible();
    await expect(page.locator('#hi-art')).toHaveText('그림은 Par와 거리로 그린 대략적인 모양이에요. 벙커·물은 공식 홀 안내 문구로 그린 대략 위치예요.');
    await page.keyboard.press('Escape');
    // 스톤 7 ("내리막, 그린 앞 우측 벙커, 좌측 해저드"): the bunker only. A plain 해저드 can be dry, so it is not drawn as water.
    await pickHole(page, 6);
    await expect(course.locator('.bunker')).toHaveCount(1);
    await expect(course.locator('.water')).toHaveCount(0);
    expect(await page.evaluate(offGreen)).toEqual([]);
    expect(await sideScroll(page)).toBe(0);
  });
}

/** What the drawn hole is made of (v31): its effect elements and the distinct paints its shapes are filled and stroked with. */
const drawingMakeup = (page: Page) => page.evaluate(() => {
  const svg = document.getElementById('course')!;
  const paints = new Set<string>();
  for (const el of svg.querySelectorAll('path, rect, ellipse, circle, use, polygon, line')) {
    // An outline written once in <defs> (v33) is never rendered, only its <use> copies: its default black is no colour.
    if (el.closest('defs')) continue;
    const s = getComputedStyle(el);
    if (s.fill && s.fill !== 'none') paints.add(s.fill);
    if (s.stroke && s.stroke !== 'none') paints.add(s.stroke);
  }
  return {
    effects: svg.querySelectorAll('linearGradient, radialGradient, pattern, mask, clipPath, filter').length,
    url: [...svg.querySelectorAll('*')].filter((el) => /url\(/.test(`${el.getAttribute('fill') ?? ''}${el.getAttribute('stroke') ?? ''}${el.getAttribute('mask') ?? ''}${el.getAttribute('clip-path') ?? ''}`)).length,
    paints: [...paints],
  };
});

test('draws each hole as a yardage book does, a flat plan view: no gradient, pattern, mask, clip or filter, at most 10 paints, no grain (v31)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const check = async (where: string) => {
    await settled(page);
    const m = await drawingMakeup(page);
    expect(m.effects, `${where}: effects`).toBe(0);
    expect(m.url, `${where}: painted by url()`).toBe(0);
    expect(m.paints.length, `${where}: ${m.paints.join(' | ')}`).toBeLessThanOrEqual(10);
  };
  // OpenStreetMap: 새별 1, and 새별 7's island green.
  await open(page);
  await expect(page.locator('#course')).toHaveAttribute('data-art', 'osm');
  await check('새별 1');
  await pickHole(page, 6);
  await check('새별 7');
  // The schematic: 라온 스톤 4, its par 3 green ringed by three bunkers (a fresh start, so the picker comes first).
  await page.evaluate(() => localStorage.clear());
  await openCourse(page, '라온', '라온 골프클럽');
  await pickHole(page, 3);
  await expect(page.locator('#course')).toHaveAttribute('data-art', 'schematic');
  await check('라온 스톤 4');
  // The grain went with the texture: no tile, no pattern on the page.
  await expect(page.locator('pattern, .grain-defs, #grain-turf')).toHaveCount(0);
});

/** In the page: WCAG contrast between two CSS colours, any syntax (palette mixes too), normalised by a one-pixel canvas. */
function ratioIn([a, b]: [string, string]): number {
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
  const rgb = (css: string) => {
    cv.clearRect(0, 0, 1, 1);
    cv.fillStyle = '#000';
    cv.fillStyle = css;
    cv.fillRect(0, 0, 1, 1);
    return [...cv.getImageData(0, 0, 1, 1).data].slice(0, 3);
  };
  const lum = (c: number[]) => {
    const f = (v: number) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
    return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
  };
  const [x, y] = [lum(rgb(a)), lum(rgb(b))].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
type Paint = 'fill' | 'stroke' | 'backgroundColor' | 'opacity';
const paintOf = (page: Page, sel: string, prop: Paint) => page.locator(sel).first().evaluate((el, p) => getComputedStyle(el)[p as Paint], prop);
const edgeOf = async (page: Page, [a, pa]: [string, Paint], [b, pb]: [string, Paint]) => page.evaluate(ratioIn, [await paintOf(page, a, pa), await paintOf(page, b, pb)] as [string, string]);
/** Whether the drawn course is what the eye meets at a point of the screen (a clip takes it out of hit testing too). */
const drawnAt = (page: Page, x: number, y: number) => page.evaluate(([px, py]) => document.elementsFromPoint(px, py).some((el) => el.closest('#course') !== null), [x, y]);

test('keeps the drawing to the open band, steps it back where the thumb shows the hole, and edges its pond and pin (v31 critique)', async ({ page }) => {
  // Below the sheet's top edge the card covers the hole; what showed beside it and above 다음 홀 (a tee, a pond's edge,
  // a strip of water) read as a glitch once the drawing lost v22's darkened edges.
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  await settled(page);
  const sheet = await rect(page, '#sheet');
  // v39: the band ends at the low hole switcher (it sits over the hole's foot), and 다음 홀 is gone. The drawing's marks
  // stay in the band; the painted ground under them runs the whole screen, behind the glass (the user: the picture runs
  // to the screen's edges and shows through the glass).
  const chips = await rect(page, '#hole-info');
  const nav = await rect(page, '#entry .hole-nav');
  expect(await drawnAt(page, 195, (chips.y + chips.height + nav.y) / 2), 'the open band').toBe(true);
  expect(await drawnAt(page, 195, nav.y + nav.height / 2), 'under the hole switcher').toBe(false);
  expect(await drawnAt(page, 195, sheet.y + sheet.height / 2), 'under the sheet').toBe(false);
  expect(await drawnAt(page, (sheet.x + sheet.width + 390) / 2, sheet.y + 80), 'beside the sheet').toBe(false);
  const paint = page.locator('#course-paint');
  await expect(paint).toBeVisible();
  expect(await paint.boundingBox()).toEqual({ x: 0, y: 0, width: 390, height: 844 });
  expect(Number(await paintOf(page, '#course', 'opacity'))).toBe(1);
  // 새별 7: water round an island green, and a fairway. The shore reads on the fairway (water on it was 1.26:1), the
  // pole on the green (white on it was 2.1:1).
  await pickHole(page, 6);
  await settled(page);
  // v39: the ground is painted on the canvas and the drawing's own water, fairway and green are clear over it, so the
  // colours are read from the paint: the middle of the water against the middle of the fairway, and the pole's edge
  // against the putting surface, each the median of the canvas pixels well inside the shape (6px from its edge).
  await expect(page.locator('#course')).toHaveClass(/painted/);
  const painted = (sel: string) => page.evaluate((s) => {
    const canvas = document.getElementById('course-paint') as HTMLCanvasElement;
    const ctx = canvas.getContext('2d')!;
    const k = canvas.width / canvas.getBoundingClientRect().width;
    const px: number[][] = [];
    // Every shape of the kind (a hole may have several ponds), on screen only.
    for (const hit of document.querySelectorAll(`#course ${s}`)) {
      // OpenStreetMap's fairway is a <use> of a shape in <defs>: its geometry is the shape's, its place the <use>'s.
      const shape = (hit instanceof SVGUseElement ? document.querySelector(hit.href.baseVal) : hit) as SVGGeometryElement;
      const placed = hit as SVGGraphicsElement;
      const inv = placed.getScreenCTM()!.inverse();
      const svg = placed.ownerSVGElement!;
      const b = placed.getBoundingClientRect();
      const inside = (x: number, y: number) => {
        const p = svg.createSVGPoint();
        p.x = x; p.y = y;
        return shape.isPointInFill(p.matrixTransform(inv));
      };
      for (let y = Math.max(6, b.top + 6); y < Math.min(innerHeight - 6, b.bottom - 6); y += 3) {
        for (let x = Math.max(6, b.left + 6); x < Math.min(innerWidth - 6, b.right - 6); x += 3) {
          if (![[0, 0], [6, 0], [-6, 0], [0, 6], [0, -6]].every(([dx, dy]) => inside(x + dx, y + dy))) continue;
          px.push([...ctx.getImageData(Math.round(x * k), Math.round(y * k), 1, 1).data].slice(0, 3));
        }
      }
    }
    const med = (i: number) => px.map((c) => c[i]).sort((a, z) => a - z)[Math.floor(px.length / 2)];
    return { n: px.length, css: `rgb(${med(0)} ${med(1)} ${med(2)})` };
  }, sel);
  const [pond, fairway, green] = [await painted('.water'), await painted('.fairway'), await painted('.green')];
  expect(Math.min(pond.n, fairway.n, green.n), `pixels sampled: water ${pond.n}, fairway ${fairway.n}, green ${green.n}`).toBeGreaterThan(20);
  expect(await page.evaluate(ratioIn, [pond.css, fairway.css] as [string, string]), 'water on fairway').toBeGreaterThanOrEqual(3);
  expect(await page.evaluate(ratioIn, [await paintOf(page, '#course .a-pole-edge', 'stroke'), green.css] as [string, string]), 'pole on green').toBeGreaterThanOrEqual(3);
  // 375×667 in 상세 (v39: 기본's bands are fitted down to 375×553 now the switcher sits low): the band is a sliver under the
  // header and the thumb shows the hole, so the drawing steps back behind the chips (at full strength the green and water
  // there were louder than the controls on them).
  await page.setViewportSize({ width: 375, height: 667 });
  await detailMode(page);
  await settled(page);
  // The window's resize event redraws and re-clips the hole; under load it can land after the line above (v32).
  // v39: the drawing ends where the band does, at the low hole switcher over the card (or the card, if higher).
  await page.waitForFunction(() => document.getElementById('course')!.style.getPropertyValue('--art-bottom') === `${Math.round(Math.min(document.getElementById('sheet')!.getBoundingClientRect().top, document.querySelector('#entry .hole-nav')!.getBoundingClientRect().top))}px`);
  await expect(page.locator('.thumb')).toBeVisible();
  expect(Number(await paintOf(page, '#course', 'opacity'))).toBeLessThanOrEqual(0.45);
  const low = await rect(page, '#sheet');
  expect(await drawnAt(page, (low.x + low.width + 375) / 2, low.y + 60), 'beside the sheet, short').toBe(false);
});

test('draws the penalties as golf objects in the icon family: a white post on grass, a red post at water, sand from above (v31)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  const [white, red, sand] = [await token(page, '--white'), await token(page, '--red'), await token(page, '--sand')];
  for (const big of [false, true]) {
    if (big) {
      await page.evaluate((key) => localStorage.setItem(key, JSON.stringify({ ...JSON.parse(localStorage.getItem(key) ?? '{}'), big: true })), PREFS_KEY);
      await page.reload();
      await expect(page.locator('body')).toHaveClass(/big/);
    }
    await page.getByRole('button', { name: '상세', exact: true }).click();
    if (await page.locator('#split-tip').isVisible()) await page.locator('#split-tip').click();
    await settled(page);
    for (const [id, part, paint] of [['stake-ob', '.stake-ob', white], ['stake-hazard', '.stake-hazard', red], ['stake-bunker', '.ic-sand', sand]] as const) {
      const svg = page.locator(`#${id} .pen-icon svg`);
      await expect(svg, id).toHaveAttribute('viewBox', '0 0 24 24');
      // v54: the line from the tokens (no attribute in the markup), as drawn.
      await expect(svg, id).toHaveCSS('stroke-width', '1.75px');
      const box = (await svg.boundingBox())!;
      // The glyphs grow with the text (v31 critique: 큰 글씨 grew the labels and left the glyphs).
      expect(Math.min(box.width, box.height), `${id}${big ? ' 큰 글씨' : ''}`).toBeGreaterThanOrEqual(big ? 28 : 24);
      expect(await svg.locator(part).evaluate((el) => getComputedStyle(el).fill), id).toBe(paint);
    }
    // The white post reads as a solid, not an empty outline: its shaded side stands off the button (it was 1.1:1).
    expect(await edgeOf(page, ['#stake-ob .stake-ob-side', 'fill'], ['#stake-ob .pen-icon', 'backgroundColor']), 'OB side').toBeGreaterThanOrEqual(3);
    // On a short screen 상세's tiles keep the glyphs at 20px at least, 24px in 큰 글씨.
    await page.setViewportSize({ width: 375, height: 553 });
    await settled(page);
    for (const id of ['stake-ob', 'stake-hazard', 'stake-bunker']) {
      const box = (await page.locator(`#${id} .pen-icon svg`).boundingBox())!;
      expect(Math.min(box.width, box.height), `${id} short${big ? ' 큰 글씨' : ''}`).toBeGreaterThanOrEqual(big ? 24 : 20);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('button', { name: '기본', exact: true }).click();
  }
});

/** Each drawn distance pill's label (SVG text in the page font) and the room the pill gives it. */
const markerFits = (page: Page) => page.evaluate(() => [...document.querySelectorAll('#course .marker')].map((g) => ({
  label: g.querySelector('text')!.textContent,
  text: (g.querySelector('text') as SVGTextElement).getComputedTextLength(),
  pill: Number(g.querySelector('rect')!.getAttribute('width')),
})));

/** Each drawn marker's label (v35): its text, whether it sits in a pill, and how the text is painted. */
const markerNumbers = (page: Page) => page.evaluate(() => [...document.querySelectorAll('#course .marker')].map((g) => {
  const t = g.querySelector('text')!;
  const s = getComputedStyle(t);
  return { label: t.textContent, pills: g.querySelectorAll('rect').length, fill: s.fill, stroke: s.stroke, halo: parseFloat(s.strokeWidth), order: s.paintOrder };
}));

test('fits the drawn distance pills to their labels in the page font where the course gives yards, and writes bare numbers where it gives metres (v24, v35)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  // 렉스필드 레이크 1 is 359 yd: the chip gives yards, so the markers (in metres) keep their unit, in a pill that fits it.
  await openCourse(page, '렉스필드', '렉스필드 컨트리클럽');
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('#hole-distance')).toContainText('yd');
  const fit = await markerFits(page);
  expect(fit.map((f) => f.label)).toEqual(['100 m', '150 m']);
  for (const f of fit) expect((f.pill - f.text) / 2, `${f.label}: room each side`).toBeGreaterThanOrEqual(6);
  // The schematic on 에코랜드 와일드 1 (342 m) shows them in a tall band (v27: Everis is drawn from OpenStreetMap). Its chip
  // gives metres, so since v35 each is its bare number (the v33 critique), white in a deep halo that reads on any ground.
  await page.evaluate(() => localStorage.clear());
  await openCourse(page, '에코랜드', '에코랜드 골프클럽');
  await expect(page.locator('#hole-distance')).toContainText(' m');
  // v39: over the painted ground the bare number sits on a small white pill (.a-marker-pill), deep green on white with
  // no halo: it reads at 4.5:1 at least, and the number keeps inside its pill.
  const numbers = await markerNumbers(page);
  expect(numbers.map((n) => n.label)).toEqual(['100', '150']);
  for (const n of numbers) expect({ pills: n.pills, stroke: n.stroke }, n.label!).toEqual({ pills: 1, stroke: 'none' });
  const onPill = await page.evaluate(() => [...document.querySelectorAll('#course .marker')].map((g) => {
    const [t, r] = [g.querySelector('text')!, g.querySelector('rect.a-marker-pill')!];
    const [tb, rb] = [t.getBoundingClientRect(), r.getBoundingClientRect()];
    return { fill: getComputedStyle(t).fill, pill: getComputedStyle(r).fill, inside: tb.left >= rb.left && tb.right <= rb.right && tb.top >= rb.top - 0.5 && tb.bottom <= rb.bottom + 0.5 };
  }));
  for (const n of onPill) {
    expect(await page.evaluate(ratioIn, [n.fill, n.pill] as [string, string])).toBeGreaterThanOrEqual(4.5);
    expect(n.inside).toBe(true);
  }
});

test('draws a pond in front of a par 3 green and a bunker on its left, as the hole note says (v22)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  // 한양 is traced from its hole maps since its outlines were drawn by eye; this checks the schematic, so without them.
  await openCourse(page, '한양', '한양컨트리클럽');
  // Hole 10 is 신코스 IN 1: "그린 앞 연못, 그린 좌측 깊은 벙커".
  await pickHole(page, 9);
  await expect(page.locator('#hole-notes li')).toHaveText(['그린 앞 연못', '그린 좌측 깊은 벙커']);
  const course = page.locator('#course');
  await expect(course.locator('.pond')).toHaveCount(1);
  await expect(course.locator('.bunker')).toHaveCount(1);
  expect(await page.evaluate(offGreen)).toEqual([]);
  const green = (await course.locator('.green').boundingBox())!;
  const pond = (await course.locator('.pond').boundingBox())!;
  const bunker = (await course.locator('.bunker').boundingBox())!;
  // In front (toward the tee) and on the left as the player faces the green. Since v33 the hole lies across the band,
  // tee at the left and the player's left up, as the header's small picture shows it.
  expect(pond.x + pond.width / 2).toBeLessThan(green.x);
  expect(bunker.y + bunker.height / 2).toBeLessThan(green.y);
});

// ---------- Everis drawn from OpenStreetMap (v27) ----------

const OSM_COPYRIGHT = 'https://www.openstreetmap.org/copyright';
/** What main.ts writes on the drawing for an OpenStreetMap hole (v33: and the schematic's in the band): the back tee, the
 * greens' middle, px per metre, the line. */
const osmAxis = (page: Page) => page.locator('#course').evaluate((el) => ({
  tee: el.dataset.tee!.split(',').map(Number),
  green: el.dataset.green!.split(',').map(Number),
  scale: Number(el.dataset.scale),
  line: el.dataset.line!.split(' ').map((p) => p.split(',').map(Number)),
}));

test('draws an Everis hole from OpenStreetMap, with a © OpenStreetMap link beside it and in 홀 안내, with no request or new storage (v27)', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if ((url.hostname !== '127.0.0.1' && url.hostname !== 'localhost') || request.method() !== 'GET' || request.postData()) requests.push(request.url());
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  const course = page.locator('#course');
  await expect(course).toHaveAttribute('data-art', 'osm');
  // 새별 1 as OpenStreetMap maps it: one fairway, two greens (the flag on one), five tees and seven bunkers.
  await expect(course.locator('.fairway')).toHaveCount(1);
  await expect(course.locator('.green')).toHaveCount(1);
  await expect(course.locator('.green2')).toHaveCount(1);
  await expect(course.locator('.tee')).toHaveCount(1);
  await expect(course.locator('.tee2')).toHaveCount(4);
  await expect(course.locator('.bunker')).toHaveCount(7);
  await expect(course.locator('.flag')).toHaveCount(1);
  // The back tee (the line's start, with its markers) in the putting green's colour, the other tees quieter in the
  // fairway's (v33 critique: a row of bright tees read as a ball's flight).
  // v39: the ground, tees included, is painted on the canvas under the drawing; the drawing's own tees are then clear,
  // there to be measured, so no tee is drawn twice.
  await expect(course).toHaveClass(/painted/);
  await expect(page.locator('#course-paint')).toBeVisible();
  expect(await course.locator('.tee').evaluate((el) => getComputedStyle(el).fill)).toBe('rgba(0, 0, 0, 0)');
  expect(await course.locator('.tee2').first().evaluate((el) => getComputedStyle(el).fill)).toBe('rgba(0, 0, 0, 0)');
  // The credit beside the drawing, legible on what is drawn behind it. Since v37 plain text, not a link (the user: a link
  // there was confusing, a tap near the card opening another site); the link stays in 홀 안내 and 앱 정보.
  const credit = page.locator('#osm-credit');
  await expect(credit).toBeVisible();
  await expect(credit).toHaveText('© OpenStreetMap');
  expect(await credit.evaluate((el) => ({ tag: el.tagName, link: el.closest('a') !== null, tab: el.tabIndex }))).toEqual({ tag: 'SPAN', link: false, tab: -1 });
  // Quiet gray text since v33, not a badge: no fill, edge, rounding or shadow; 13px at the help weight.
  expect(await credit.evaluate((el) => {
    const s = getComputedStyle(el);
    return { background: s.backgroundColor, border: s.borderTopWidth, radius: s.borderTopLeftRadius, shadow: s.boxShadow, padding: s.paddingLeft, size: s.fontSize, weight: s.fontWeight, colour: s.color };
    // v39: white at 62% with a soft dark text shadow, over the painted ground (expectCreditLegible checks it reads).
  })).toEqual({ background: 'rgba(0, 0, 0, 0)', border: '0px', radius: '0px', shadow: 'none', padding: '0px', size: '13px', weight: '400', colour: await page.evaluate(() => {
    const probe = document.createElement('i');
    probe.style.color = 'rgb(255 255 255 / .62)';
    document.body.append(probe);
    const c = getComputedStyle(probe).color;
    probe.remove();
    return c;
  }) });
  await expectCreditLegible(page, '새별 1');
  // Nothing to tap (v37): a tap on it does not go anywhere or open a window.
  expect((await credit.boundingBox())!.y + (await credit.boundingBox())!.height).toBeLessThanOrEqual((await page.locator('#sheet').boundingBox())!.y + 0.5);
  const at = (await credit.boundingBox())!;
  await page.mouse.click(at.x + at.width / 2, at.y + at.height / 2);
  expect(page.url()).not.toContain('openstreetmap');
  expect(page.context().pages()).toHaveLength(1);
  // 홀 안내 says where the shape comes from, with the same link; v22's line about approximate hazards is the schematic's.
  await page.locator('#info-btn').click();
  await expect(page.locator('#hi-osm')).toBeVisible();
  await expect(page.locator('#hi-osm a')).toHaveAttribute('href', OSM_COPYRIGHT);
  await expect(page.locator('#hi-osm a')).toHaveAttribute('target', '_blank');
  await expect(page.locator('#hi-art')).toBeHidden();
  await page.keyboard.press('Escape');
  // The next hole is its own shape, still from OpenStreetMap.
  const green = await course.locator('.green').getAttribute('d');
  await page.getByRole('button', { name: '다음 홀로 이동' }).click();
  await expect(page.locator('#hole-n')).toHaveText('2');
  await expect(course).toHaveAttribute('data-art', 'osm');
  expect(await course.locator('.green').getAttribute('d')).not.toBe(green);
  await expect(credit).toBeVisible();
  // The whole of a long hole in the band (v33): 새별 3 (par 5) shows its 100 m and 150 m markers, as the schematic does:
  // since v35 their bare numbers, Everis giving its lengths in metres.
  await page.getByRole('button', { name: '다음 홀로 이동' }).click();
  await expect(page.locator('#hole-n')).toHaveText('3');
  await page.evaluate(() => document.fonts.ready);
  const numbers = await markerNumbers(page);
  expect(numbers.map((n) => n.label)).toEqual(['100', '150']);
  // v39: each bare number on its small white pill (the one rect of the marker).
  for (const n of numbers) expect(n.pills, n.label!).toBe(1);
  // Bundled: no request left the page, and nothing new was stored.
  expect(requests).toEqual([]);
  expect(await page.evaluate(() => ({ keys: Object.keys(localStorage).sort(), sessionStorage: sessionStorage.length, cookies: document.cookie })))
    .toEqual({ keys: [PREFS_KEY, STORAGE_KEY].sort(), sessionStorage: 0, cookies: '' });
  expect(await page.evaluate(async () => (await indexedDB.databases()).length)).toBe(0);
});

test('keeps the schematic, with no OpenStreetMap credit, on a course it does not draw (v27)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openCourse(page, '에코랜드', '에코랜드 골프클럽');
  await expect(page.locator('#course')).toHaveAttribute('data-art', 'schematic');
  await expect(page.locator('#osm-credit')).toBeHidden();
  await page.locator('#info-btn').click();
  await expect(page.locator('#hole-pop')).toBeVisible();
  await expect(page.locator('#hi-osm')).toBeHidden();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: '다음 홀로 이동' }).click();
  await expect(page.locator('#course')).toHaveAttribute('data-art', 'schematic');
  await expect(page.locator('#osm-credit')).toBeHidden();
  expect(await sideScroll(page)).toBe(0);
});

test('draws a 핀크스 hole traced from its official hole map, with no OpenStreetMap credit, and the schematic where none was traced (v40)', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.hostname !== '127.0.0.1' && url.hostname !== 'localhost') requests.push(request.url());
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await openCourse(page, '핀크스', '핀크스 골프클럽', { traced: true });
  const course = page.locator('#course');
  await expect(course).toHaveAttribute('data-art', 'traced');
  await expect(course.locator(':scope > .fairway').first()).toBeAttached();
  await expect(course.locator(':scope > .green')).toHaveCount(1);
  await expect(course).toHaveClass(/painted/);
  // Not OpenStreetMap's: no credit beside it; 홀 안내 says it follows the course's own hole map.
  await expect(page.locator('#osm-credit')).toBeHidden();
  await page.locator('#info-btn').click();
  await expect(page.locator('#hi-traced')).toBeVisible();
  await expect(page.locator('#hi-traced')).toHaveText('그림은 골프장 공식 코스 안내도를 보고 대략 따라 그린 모양이에요.');
  await expect(page.locator('#hi-osm')).toBeHidden();
  await expect(page.locator('#hi-art')).toBeHidden();
  await page.keyboard.press('Escape');
  // 이스트 2 was not traced (its green could not be told from the map): the schematic, and 홀 안내 says so.
  await page.getByRole('button', { name: '다음 홀로 이동' }).click();
  await expect(page.locator('#hole-n')).toHaveText('2');
  await expect(course).toHaveAttribute('data-art', 'schematic');
  await page.locator('#info-btn').click();
  await expect(page.locator('#hi-art')).toBeVisible();
  await expect(page.locator('#hi-traced')).toBeHidden();
  await page.keyboard.press('Escape');
  // Back on 1, traced again; the outlines came with the app, from its own origin.
  await page.getByRole('button', { name: '이전 홀', exact: true }).click();
  await expect(course).toHaveAttribute('data-art', 'traced');
  expect(await sideScroll(page)).toBe(0);
  expect(requests).toEqual([]);
});

test('keeps the schematic, with no credit, on the Everis holes OpenStreetMap does not match and on a screen with no open band (v27)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  const course = page.locator('#course');
  const credit = page.locator('#osm-credit');
  // 레이크 4 and 5 (holes 13 and 14 of 새별·레이크) stay on the schematic; 레이크 6 is drawn from OpenStreetMap.
  for (const [index, art] of [[12, 'schematic'], [13, 'schematic'], [14, 'osm']] as const) {
    await pickHole(page, index);
    await expect(course, `hole ${index + 1}`).toHaveAttribute('data-art', art);
    if (art === 'osm') await expect(credit).toBeVisible();
    else await expect(credit).toBeHidden();
  }
  // A band with no room for the drawing and its credit (v39: 375×667 in 상세; 기본's bands are fitted down to 375×553 now
  // the switcher sits low): the schematic, as before.
  await page.setViewportSize({ width: 375, height: 667 });
  await pickHole(page, 0);
  await detailMode(page);
  await expect(course).toHaveAttribute('data-art', 'schematic');
  await expect(credit).toBeHidden();
  await expect(page.locator('#hole-thumb')).toBeVisible();
  expect(await sideScroll(page)).toBe(0);
});

// 360×640 has no band to fit since v33 (under 50px): the header's small drawing shows instead (tested below).
for (const [width, height] of [[375, 667], [390, 844]]) {
  test(`lines up an OpenStreetMap hole and its credit within 1px at ${width}×${height} (v27)`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await open(page);
    await atRest(page);
    const course = page.locator('#course');
    await expect(course).toHaveAttribute('data-art', 'osm');
    const sheet = await rect(page, '#sheet');
    const credit = await rect(page, '#osm-credit');
    // The credit 6px above the card (alone on that line since v29 took the version off 기록). As text (v33) its left edge
    // is the card's content edge, where the first capsule starts (the pill stood on the card's outer edge, its text 8px in).
    expectAligned(credit.x, (await rect(page, '.club-driver .pill')).x, 'credit left = the first capsule\'s left');
    // v39: the switcher sits low, between the hole and the card; the credit is at the band's foot, 12px above the pill
    // (style.css: two 6px steps), clear of the ring that hangs 10px above it.
    expectAligned(credit.y + credit.height, (await rect(page, '#entry .nav-pill')).y - 12, 'credit bottom 12px above the hole switcher');
    expect(credit.y).toBeGreaterThanOrEqual((await rect(page, '#hole-info')).y + (await rect(page, '#hole-info')).height + 4);
    // The axis (v33): across the band between the chips and the card, the back tee at the left and the greens' middle
    // level with it at the right.
    const axis = await osmAxis(page);
    const top = (await visibleBand(page)).y0;
    expect(axis.tee[0]).toBeLessThan(axis.green[0]);
    expectAligned(axis.green[1], axis.tee[1], 'greens level with the back tee');
    for (const [x, y] of [axis.tee, axis.green]) {
      expect(x).toBeGreaterThanOrEqual(sheet.x);
      expect(x).toBeLessThanOrEqual(sheet.x + sheet.width);
      expect(y).toBeGreaterThan(top);
      expect(y).toBeLessThan(sheet.y);
    }
    expectAligned(axis.line[0][0], axis.tee[0], 'line starts at the tee (x)');
    expectAligned(axis.line[0][1], axis.tee[1], 'line starts at the tee (y)');
    expectAligned(axis.line[axis.line.length - 1][0], axis.green[0], 'line ends at the greens (x)');
    expectAligned(axis.line[axis.line.length - 1][1], axis.green[1], 'line ends at the greens (y)');
    // The drawn back tee holds that point, and the cup stands on the flagged green.
    const inside = await course.evaluate((el, at) => {
      const svg = el as unknown as SVGSVGElement;
      const p = svg.createSVGPoint();
      [p.x, p.y] = at;
      const cup = el.querySelector('.a-cup')!;
      const q = svg.createSVGPoint();
      q.x = Number(cup.getAttribute('cx'));
      q.y = Number(cup.getAttribute('cy'));
      return { tee: el.querySelector<SVGGeometryElement>('.tee')!.isPointInFill(p), cup: el.querySelector<SVGGeometryElement>('.green')!.isPointInFill(q) };
    }, axis.tee);
    expect(inside).toEqual({ tee: true, cup: true });
    // Nothing drawn to be read sits under the credit: not the flag, not a distance pill.
    const clearOfCredit = () => page.evaluate((c) => [...document.querySelectorAll('#course .flag, #course .marker')].filter((el) => {
      const r = el.getBoundingClientRect();
      return r.right > c.x && r.left < c.x + c.width && r.bottom > c.y && r.top < c.y + c.height;
    }).length, credit);
    expect(await clearOfCredit()).toBe(0);
    expect(await sideScroll(page)).toBe(0);
    // In 상세 too (four capsules on one grid from the same content edge), on the tall screen where the credit still shows.
    if (height >= 800) {
      await page.getByRole('button', { name: '상세', exact: true }).click();
      if (await page.locator('#split-tip').isVisible()) await page.locator('#split-tip').click();
      await atRest(page);
      await expect(page.locator('#osm-credit')).toBeVisible();
      expectAligned((await rect(page, '#osm-credit')).x, (await rect(page, '.club-driver .pill')).x, '상세: credit left = the first capsule\'s left');
      await page.getByRole('button', { name: '기본', exact: true }).click();
      await atRest(page);
    }
    // A tall band shows the whole of a long hole (v33): 새별 3 (par 5) shows its 100 m and 150 m markers, each its distance
    // along the line of play from the greens' middle at the drawing's scale.
    if (height < 800) return;
    await page.getByRole('button', { name: '다음 홀로 이동' }).click();
    await page.getByRole('button', { name: '다음 홀로 이동' }).click();
    await expect(page.locator('#hole-n')).toHaveText('3');
    const long = await osmAxis(page);
    const markers = await course.locator('.marker circle').evaluateAll((list) => list.map((c) => ({ x: Number(c.getAttribute('cx')), y: Number(c.getAttribute('cy')), d: Number(c.closest('g')!.querySelector('text')!.textContent!.replace(' m', '')) })));
    expect(markers.map((m) => m.d)).toEqual([100, 150]);
    for (const m of markers) {
      let along = 0;
      let found = NaN;
      for (let i = long.line.length - 1; i > 0; i--) {
        const [a, b] = [long.line[i], long.line[i - 1]];
        const seg = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const t = ((m.x - a[0]) * (b[0] - a[0]) + (m.y - a[1]) * (b[1] - a[1])) / (seg * seg);
        if (t >= -0.01 && t <= 1.01 && Math.abs((m.x - a[0]) * (b[1] - a[1]) - (m.y - a[1]) * (b[0] - a[0])) / seg < 0.6) {
          found = along + t * seg;
          break;
        }
        along += seg;
      }
      expectAligned(found, m.d * long.scale, `${m.d} m marker along the line`);
      expect(m.y, `${m.d} m marker in the band`).toBeLessThan(sheet.y);
    }
    expect(await clearOfCredit()).toBe(0);
  });
}

test.describe('with hole notes in the course data', () => {
  test.use({ viewport: { width: 375, height: 667 } });

  test('shows the length, handicap, layout note and official guide link', async ({ page }) => {
    await open(page);
    // Everis 새별 1 as its own hole guide gives it: one length with no tee name, the handicap and a short note.
    await expect(page.locator('#hole-distance')).toHaveText('381 m');
    // One header row: Par, length and HDCP in one pill; the note's phrases and the guide behind one 홀 안내 chip.
    await expect(page.locator('#hole-hdcp')).toHaveText('HDCP 3');
    expect((await page.locator('#hole-info').boundingBox())!.height).toBeLessThanOrEqual(34);
    const infoBtn = page.getByRole('button', { name: '홀 안내, 특징 3개' });
    await expect(page.locator('#info-n')).toHaveText('3');
    await infoBtn.click();
    await expect(page.locator('#hole-pop')).toBeVisible();
    await expect(infoBtn).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#hi-title')).toHaveText('1번 홀 안내');
    await expect(page.locator('#hi-facts')).toHaveText('Par 4, 381 m, HDCP 3');
    await expect(page.locator('#hole-notes li')).toHaveText(['내리막', '블라인드 티샷', '좌우 OB']);
    const guide = page.getByRole('link', { name: '공식 홀 안내, 새 창' });
    // Measured at rest: while the popover rises, WebKit reads the moving 48px link as 47.99998 (v21).
    await atRest(page);
    expect((await guide.boundingBox())!.height).toBeGreaterThanOrEqual(48);
    await expect(guide).toHaveAttribute('href', /^https:\/\/[^/]+\//);
    await expect(guide).toHaveAttribute('target', '_blank');
    await expect(guide).toHaveAttribute('rel', 'noopener noreferrer');
    expect(await sideScroll(page)).toBe(0);
    await page.keyboard.press('Escape');
    await expect(page.locator('#hole-pop')).toBeHidden();
    await expect(infoBtn).toBeFocused();
    await showCard(page);
    await pickHole(page, 9);
    await expect(page.locator('#hole-notes li')).toHaveText(['우 도그렉', '그린 뒤 내리막']);
    await expect(page.locator('#hole-hdcp')).toHaveText('HDCP 5');
  });

  test('bends a dogleg on the schematic: a right-hand dogleg’s green sits to the player’s right of the tee', async ({ page }) => {
    // 에코랜드 와일드 5 ("우 도그렉, …") bends right. Across the band (v33) the player's right is down, as the header's
    // small picture shows it, so its green sits below the tee's level.
    await openCourse(page, '에코랜드', '에코랜드 골프클럽');
    await pickHole(page, 4);
    await expect(page.locator('#hole-notes li').first()).toHaveText('우 도그렉');
    await expect(page.locator('#course')).toHaveAttribute('data-art', 'schematic');
    await expect.poll(async () => {
      const axis = await osmAxis(page);
      return axis.green[1] - axis.tee[1];
    }).toBeGreaterThan(8);
  });
});

test('shows Everis 레이크 1’s right-hand dogleg from OpenStreetMap: the line of play bends left of the tee–green line, then into the green (v27)', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await open(page);
  await pickHole(page, 9);
  const course = page.locator('#course');
  await expect(course).toHaveAttribute('data-art', 'osm');
  const line = await course.evaluate((el) => el.dataset.line!.split(' ').map((p) => p.split(',').map(Number)));
  const level = line[0][1];
  // A right-hand dogleg: straight out to the elbow, which lies left of the straight tee–green line, then right to the
  // green. Across the band (v33) the player's left is up and the tee and the greens' middle are level.
  expect(Math.min(...line.map(([, y]) => y))).toBeLessThan(level - 8);
  expect(line[line.length - 1][1]).toBeCloseTo(level, 0);
});

// ---------- The hole in the band 기록 shows (v33) ----------

type Band = { x0: number; y0: number; x1: number; y1: number };
/**
 * The band as the page lays it out: from under the hole switcher and the score badge to the sheet's top edge, across the
 * sheet (v38: the chip row lies over it, its pills see-through; v33–v37 started it under the chips).
 */
// v39: the band starts under the top bar (the course's name and the score badge; the switcher moved down) and ends at
// the low hole switcher, which sits over the hole's foot between the hole and the card.
const visibleBand = (page: Page) => page.evaluate((): Band => {
  const bar = Math.max(document.querySelector('#entry .round-head')!.getBoundingClientRect().bottom, document.getElementById('badge')!.getBoundingClientRect().bottom);
  const sheet = document.getElementById('sheet')!.getBoundingClientRect();
  const nav = document.querySelector('#entry .hole-nav')!.getBoundingClientRect();
  return { x0: sheet.left, y0: bar, x1: sheet.right, y1: Math.min(sheet.top, nav.top) };
});

/**
 * Points inside each drawn part the selectors name (a grid over its box, kept where the shape fills), each with whether
 * it lies in the band and whether the drawing is what the eye meets there: nothing painted over it (a chip, the card,
 * the credit: anything with a fill, a picture or an icon), only the screen's clear containers.
 */
const seenParts = (page: Page, band: Band, selectors: string[], probes: [number, number][] = []) => page.evaluate(([b, list, spots]) => {
  const svg = document.getElementById('course') as unknown as SVGSVGElement;
  const out: { part: string; at: string; inBand: boolean; onTop: boolean }[] = [];
  const unpainted = (s: CSSStyleDeclaration) => /^(transparent|rgba\(.*,\s*0\))$/.test(s.backgroundColor) && s.backgroundImage === 'none';
  // Over the point: a clear container, or a control hit only through a clear pseudo-element reaching past its box (the
  // chips' 48px touch areas reach into the band; nothing there is drawn, and the drawing takes no taps).
  const texted = (el: Element) => [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim() !== '');
  // The chip row's pills (v38) are see-through, their words a caption on the drawing: the hole shows through them. Their
  // own text and any part that is not (the 홀 안내 count's disc, the small picture) still cover it.
  const pill = (el: Element) => el.closest('#hole-info') !== null && !el.closest('.info-n, .thumb') && (() => {
    const bg = getComputedStyle(el).backgroundColor;
    const alpha = /^rgba\(.*,\s*([\d.]+)\)$/.exec(bg)?.[1] ?? /^color\(srgb [^/]*\/\s*([\d.]+)\)$/.exec(bg)?.[1];
    return bg === 'transparent' || (alpha !== undefined && Number(alpha) < 1);
  })();
  const clear = (el: Element, x: number, y: number) => {
    const r = el.getBoundingClientRect();
    if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return pill(el) || (unpainted(getComputedStyle(el)) && !texted(el) && !(el instanceof SVGElement) && !(el instanceof HTMLImageElement));
    return ['::before', '::after'].every((p) => unpainted(getComputedStyle(el, p)));
  };
  const seen = (x: number, y: number) => {
    const stack = document.elementsFromPoint(x, y);
    const at = stack.findIndex((el) => el.closest('#course') !== null);
    return at >= 0 && stack.slice(0, at).every((el) => clear(el, x, y));
  };
  for (const sel of list) {
    document.querySelectorAll<SVGGeometryElement>(`#course ${sel}`).forEach((el, n) => {
      const box = el.getBBox();
      const pts: [number, number][] = [];
      for (let i = 1; i < 8; i++) {
        for (let j = 1; j < 8; j++) {
          const p = svg.createSVGPoint();
          p.x = box.x + (box.width * i) / 8;
          p.y = box.y + (box.height * j) / 8;
          if (el.isPointInFill(p)) pts.push([p.x, p.y]);
        }
      }
      if (!pts.length) pts.push([box.x + box.width / 2, box.y + box.height / 2]);
      for (const [x, y] of pts) {
        out.push({
          part: `${sel} ${n + 1}`,
          at: `${Math.round(x)},${Math.round(y)}`,
          inBand: x >= b.x0 - 0.5 && x <= b.x1 + 0.5 && y >= b.y0 - 0.5 && y <= b.y1 + 0.5,
          onTop: seen(x, y),
        });
      }
    });
  }
  return { parts: out, probes: spots.map(([x, y]) => seen(x, y)) };
}, [band, selectors, probes] as const);

/**
 * Each part the selectors name in sight: in the band and on top there, with the count of each as given. `covered` are
 * points where something painted lies over the drawing (the Par chip, the credit): the check must see them as covered.
 */
async function expectInSight(page: Page, where: string, counts: Record<string, number>, covered: [number, number][] = []) {
  await settled(page);
  const band = await visibleBand(page);
  for (const [sel, n] of Object.entries(counts)) await expect(page.locator(`#course ${sel}`), `${where}: ${sel}`).toHaveCount(n);
  const { parts: seen, probes } = await seenParts(page, band, Object.keys(counts), covered);
  expect(seen.length, `${where}: points checked`).toBeGreaterThan(Object.keys(counts).length);
  expect(seen.filter((p) => !p.inBand || !p.onTop).map((p) => `${p.part} at ${p.at}: ${p.inBand ? 'covered' : 'outside the band'}`), where).toEqual([]);
  expect(probes, `${where}: what lies over the drawing is seen as covering it`).toEqual(covered.map(() => false));
  // main.ts measured the same band when it drew the hole.
  const drawn = (await page.locator('#course').getAttribute('data-band'))!.split(',').map(Number);
  [band.x0, band.y0, band.x1, band.y1].forEach((v, i) => expectAligned(drawn[i], v, `${where}: band edge ${i}`));
}

for (const [width, height] of [[390, 844], [375, 667]]) {
  test(`fits each hole into the band between the chips and the sheet: its tee, green, flag and named hazards in sight at ${width}×${height} (v33)`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    // Everis from OpenStreetMap: 새별 1 (v31 drew a bunker behind its greens under the Par chip) and 7 (an island green).
    await open(page);
    await expect(page.locator('#course')).toHaveAttribute('data-art', 'osm');
    await settled(page);
    const middle = (r: { x: number; y: number; width: number; height: number }): [number, number] => [r.x + r.width / 2, r.y + r.height / 2];
    await expectInSight(page, '새별 1', { '.tee': 1, '.tee2': 4, '.green': 1, '.green2': 1, '.flag': 1, '.bunker path': 7 },
      [middle(await rect(page, '#osm-credit')), middle(await rect(page, '#info-n'))]);
    await expectCreditLegible(page, '새별 1');
    // v38: the drawing runs on behind the chip row (v33–v37 started it under the chips), and stops under the switcher.
    const chips = await rect(page, '#hole-info');
    const info = await rect(page, '#info-btn');
    const switcher = await rect(page, '#entry .switcher');
    expect(await drawnAt(page, info.x - 12, chips.y + chips.height / 2), 'between the chips').toBe(true);
    expect(await drawnAt(page, info.x - 12, switcher.y + switcher.height - 2), 'beside the switcher').toBe(false);
    await pickHole(page, 6);
    await expect(page.locator('#course')).toHaveAttribute('data-art', 'osm');
    await expectInSight(page, '새별 7', { '.tee': 1, '.green': 1, '.flag': 1 });
    await expectCreditLegible(page, '새별 7');
    // 그린필드's schematic: 4's tee shot carries a pond (v31 drew it behind the card), 6 is a par 3 with waste bunkers round
    // its green, 7 a par 5 with a pond in front of its green.
    await page.evaluate(() => localStorage.clear());
    await openCourse(page, '그린필드', '그린필드 CC');
    for (const [index, counts] of [
      [3, { '.tee': 1, '.green': 1, '.flag': 1, '.pond .water': 1 }],
      [5, { '.tee': 1, '.green': 1, '.flag': 1, '.bunker path': 3 }],
      [6, { '.tee': 1, '.green': 1, '.flag': 1, '.pond .water': 1 }],
    ] as const) {
      await pickHole(page, index);
      await expect(page.locator('#course')).toHaveAttribute('data-art', 'schematic');
      await expectInSight(page, `그린필드 ${index + 1}`, counts);
    }
    expect(await sideScroll(page)).toBe(0);
  });
}

/** The sheet at rest after a hole change: its slide (a transition begun on the next frame) over and the copy that left gone. */
const sheetAtRest = (page: Page) => page.waitForFunction(() => getComputedStyle(document.getElementById('sheet')!).transform === 'none'
  && document.querySelector('.sheet.ghost') === null && document.getAnimations().every((a) => a.playState !== 'running'));

/** The credit's end and alignment (v33): its left edge on the first capsule's, or at the right end its right edge on the last's. */
async function expectCreditAligned(page: Page, where: string) {
  await sheetAtRest(page);
  const credit = await rect(page, '#osm-credit');
  if (await page.locator('#osm-credit').evaluate((el) => el.classList.contains('end'))) {
    const last = await rect(page, '.club-putts .pill');
    expectAligned(credit.x + credit.width, last.x + last.width, `${where}: credit right = the last capsule's right`);
  } else {
    expectAligned(credit.x, (await rect(page, '.club-driver .pill')).x, `${where}: credit left = the first capsule's left`);
  }
}

test('stands the © OpenStreetMap credit at the card’s right end where water would lie behind it at the left: 레이크 1 at 375×667 (v33)', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await open(page);
  // 레이크 1 (hole 10): its lake reaches the band's bottom left whatever room the hole is moved to.
  await pickHole(page, 9);
  await expect(page.locator('#course')).toHaveAttribute('data-art', 'osm');
  await expect(page.locator('#osm-credit')).toHaveClass(/\bend\b/);
  await settled(page);
  await expectCreditAligned(page, '레이크 1');
  await expectCreditLegible(page, '레이크 1');
  const middle = (r: { x: number; y: number; width: number; height: number }): [number, number] => [r.x + r.width / 2, r.y + r.height / 2];
  await expectInSight(page, '레이크 1', { '.tee': 1, '.green': 1, '.flag': 1 }, [middle(await rect(page, '#osm-credit'))]);
  // The next hole has no water there: the credit is back at the left.
  await page.getByRole('button', { name: '다음 홀로 이동' }).click();
  await expect(page.locator('#hole-n')).toHaveText('11');
  await expect(page.locator('#osm-credit')).not.toHaveClass(/\bend\b/);
  await settled(page);
  await expectCreditAligned(page, '레이크 2');
  await expectCreditLegible(page, '레이크 2');
});

for (const [width, height] of [[390, 844], [375, 667]]) {
  test(`keeps the © OpenStreetMap credit legible on every hole drawn from OpenStreetMap at ${width}×${height} (v33)`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await open(page);
    // The round's 18 holes: 새별 and 레이크, 레이크 4 and 5 on the schematic (no credit).
    for (let n = 1; n <= 18; n++) {
      if (n > 1) {
        await page.getByRole('button', { name: '다음 홀로 이동' }).click();
        await expect(page.locator('#hole-n')).toHaveText(String(n));
      }
      if ((await page.locator('#course').getAttribute('data-art')) !== 'osm') continue;
      await settled(page);
      await expectCreditAligned(page, `hole ${n}`);
      await expectCreditLegible(page, `hole ${n}`);
    }
  });
}

/**
 * A band too short to fit the hole (v33: under 50px, measured where the hole is drawn): the header's small drawing leads
 * the chip row instead, as at 375×553, and the drawing behind steps back; no hole is fitted, so none is drawn from
 * OpenStreetMap and no credit shows. The row still holds Par, length and HDCP whole, its ends on the card's edges.
 */
async function expectThumbInstead(page: Page, where: string) {
  await atRest(page);
  await expect(page.locator('#hole-thumb'), where).toBeVisible();
  await expect(page.locator('#course'), where).toHaveAttribute('data-art', 'schematic');
  expect(await page.locator('#course').getAttribute('data-band'), where).toBeNull();
  await expect(page.locator('#osm-credit'), where).toBeHidden();
  expect(Number(await paintOf(page, '#course', 'opacity')), where).toBeLessThanOrEqual(0.45);
  const meta = await page.locator('#meta').evaluate((el) => ({ clipped: el.scrollWidth > el.clientWidth + 0.5, tight: el.classList.contains('tight') || el.classList.contains('tighter') }));
  expect(meta, `${where}: Par, length and HDCP whole beside the small drawing`).toEqual({ clipped: false, tight: false });
  await expect(page.locator('#hole-distance'), where).toBeVisible();
  await expect(page.locator('#hole-hdcp'), where).toBeVisible();
  const sheet = await rect(page, '#sheet');
  expectAligned((await rect(page, '#hole-thumb')).x, sheet.x, `${where}: small drawing left = card left`);
  const info = await rect(page, '#info-btn');
  expectAligned(info.x + info.width, sheet.x + sheet.width, `${where}: 홀 안내 right = card right`);
  expect(await sideScroll(page), where).toBe(0);
}

// v39: the switcher left the top bar for the band's foot and the island sits lower under 700px, so 기본's band is fitted
// at 375×553 (about 85px) as at 360×640 (about 70px); 상세's taller card leaves under 50px at 360×640 and 375×667, which
// show the small drawing, and on 375×553 상세 hides the chip row, picture and all (as since v23).
test('shows the header’s small drawing instead of fitting a band under 50px: 360×640 and 375×667 in 상세; 375×553 and 360×640 기본 are fitted (v39)', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 553 });
  await open(page);
  await atRest(page);
  await expect(page.locator('#course')).toHaveAttribute('data-art', 'osm');
  await expect(page.locator('#hole-thumb')).toBeHidden();
  await page.getByRole('button', { name: '상세', exact: true }).click();
  if (await page.locator('#split-tip').isVisible()) await page.locator('#split-tip').click();
  await atRest(page);
  await expect(page.locator('#hole-info')).toBeHidden();
  await page.getByRole('button', { name: '기본', exact: true }).click();
  await page.setViewportSize({ width: 360, height: 640 });
  await atRest(page);
  await expect(page.locator('#course')).toHaveAttribute('data-art', 'osm');
  await expect(page.locator('#hole-thumb')).toBeHidden();
  await page.getByRole('button', { name: '상세', exact: true }).click();
  await expectThumbInstead(page, '360×640 상세');
  // 375×667: 상세's band is under 50px, 기본's is fitted.
  await page.setViewportSize({ width: 375, height: 667 });
  await expectThumbInstead(page, '375×667 상세');
  await page.getByRole('button', { name: '기본', exact: true }).click();
  await atRest(page);
  await expect(page.locator('#course')).toHaveAttribute('data-art', 'osm');
  await expect(page.locator('#hole-thumb')).toBeHidden();
  await expect(page.locator('#osm-credit')).toBeVisible();
});

// The row beside the small drawing once the round's progress shows (v33): HDCP steps into 홀 안내 by fitMeta's rule, and
// nothing in the row runs past fitMeta's 1px allowance (on holes 10–18 the length pill's text takes 1px of its right
// padding; a stricter rule would flip with 1px text-width differences between platforms), clips with an ellipsis or
// overlaps. v39: the round's progress moved to the top bar and Par and HCP to the low switcher, so the row is the small
// drawing, the length and 홀 안내 on every hole; checked on 375×667 in 상세, where the small drawing shows (기본's bands are
// fitted since v39, and 375×553's 상세 hides the row).
test('keeps the chip row whole beside the header’s small drawing as the round goes on, the progress in the top bar: nothing clipped past 1px or overlapping (v39)', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await open(page);
  await detailMode(page);
  const row = async (where: string) => {
    await atRest(page);
    await expect(page.locator('#hole-thumb'), where).toBeVisible();
    const parts = await page.evaluate(() => ['hole-thumb', 'meta', 'info-btn']
      .map((id) => document.getElementById(id)!)
      .filter((el) => !el.hidden && getComputedStyle(el).display !== 'none')
      .map((el) => {
        const r = el.getBoundingClientRect();
        return { id: el.id, x0: r.left, x1: r.right, over: el.scrollWidth - el.clientWidth };
      }));
    for (const part of parts) expect(part.over, `${where}: ${part.id} past fitMeta's 1px`).toBeLessThanOrEqual(1);
    for (let k = 1; k < parts.length; k++) expect(parts[k].x0, `${where}: ${parts[k].id} clear of ${parts[k - 1].id}`).toBeGreaterThanOrEqual(parts[k - 1].x1);
    const sheet = await rect(page, '#sheet');
    expect(parts[0].x0, `${where}: the row's left`).toBeGreaterThanOrEqual(sheet.x - 1);
    expect(parts[parts.length - 1].x1, `${where}: the row's right`).toBeLessThanOrEqual(sheet.x + sheet.width + 1);
    const ellipsis = await page.evaluate(() => [...document.querySelectorAll('#hole-info *')].filter((el) => getComputedStyle(el).textOverflow === 'ellipsis' && el.scrollWidth > el.clientWidth + 1).length);
    expect(ellipsis, `${where}: an ellipsis in the row`).toBe(0);
    return parts.map((part) => part.id);
  };
  expect(await row('hole 1')).toEqual(['hole-thumb', 'meta', 'info-btn']);
  await expect(page.locator('#hole-hdcp')).toBeVisible();
  // A score on each hole, then on to the next, where the progress pill shows: one digit, then two on hole 11. (The first
  // capsule is 티샷 on a par 3, so it is tapped by its place; moving on ends the last tap's 되돌리기.)
  for (let n = 1; n <= 10; n++) {
    await page.locator('.club-driver .plus').click();
    await page.locator('.club-putts .plus').click();
    await page.getByRole('button', { name: '다음 홀로 이동' }).click();
    await expect(page.locator('#hole-n')).toHaveText(String(n + 1));
    await expect(page.locator('#undo')).toBeHidden();
    const where = `hole ${n + 1} after ${n} played`;
    expect(await row(where), where).toEqual(['hole-thumb', 'meta', 'info-btn']);
    await expect(page.locator('.round-head #progress'), `${where}: the progress in the top bar`).toBeVisible();
    await expect(page.locator('#prog-n'), where).toHaveText(`${n}홀까지`);
    await expect(page.locator('#nav-hcp'), `${where}: HCP on the switcher`).toHaveText(/^\d+$/);
    await expect(page.locator('#nav-par'), where).toHaveText(/^[345]$/);
  }
});

test('lays the hole across the band at one scale, tee at the left, and measures 100 m and 150 m to the green’s middle, as 홀 안내 says (v33)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openCourse(page, '에코랜드', '에코랜드 골프클럽');
  const course = page.locator('#course');
  await expect(course).toHaveAttribute('data-art', 'schematic');
  await settled(page);
  const axis = await osmAxis(page);
  const band = await visibleBand(page);
  // The tee at the left of the band, the green's middle at its right; 와일드 1 is "약한 좌 도그렉", so it bends up, to the
  // player's left (as the header's small picture does).
  expect(axis.tee[0]).toBeLessThan(band.x0 + (band.x1 - band.x0) / 4);
  expect(axis.green[0]).toBeGreaterThan(band.x0 + ((band.x1 - band.x0) * 3) / 4);
  expect(axis.green[1]).toBeLessThan(axis.tee[1] - 8);
  // The green near its real size: about 32 m along the line at the drawing's scale.
  const green = await shapeBox(course.locator('.green'));
  expect(Math.abs(green.width - 32 * axis.scale)).toBeLessThanOrEqual(32 * axis.scale * 0.1);
  // Both markers, each its distance from the green's middle along the line of play.
  const markers = await course.locator('.marker circle').evaluateAll((list) => list.map((c) => ({ x: Number(c.getAttribute('cx')), y: Number(c.getAttribute('cy')), d: Number(c.closest('g')!.querySelector('text')!.textContent!.replace(' m', '')) })));
  expect(markers.map((m) => m.d)).toEqual([100, 150]);
  for (const m of markers) {
    let along = 0;
    let found = NaN;
    for (let i = axis.line.length - 1; i > 0; i--) {
      const [a, b] = [axis.line[i], axis.line[i - 1]];
      const seg = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const t = ((m.x - a[0]) * (b[0] - a[0]) + (m.y - a[1]) * (b[1] - a[1])) / (seg * seg);
      if (t >= -0.01 && t <= 1.01 && Math.abs((m.x - a[0]) * (b[1] - a[1]) - (m.y - a[1]) * (b[0] - a[0])) / seg < 0.6) {
        found = along + t * seg;
        break;
      }
      along += seg;
    }
    expectAligned(found, m.d * axis.scale, `${m.d} m from the green's middle along the line`);
  }
  await page.locator('#info-btn').click();
  await expect(page.locator('#hi-marks')).toBeVisible();
  // v35: the markers are bare numbers where the chip gives metres, so 홀 안내 names the unit.
  await expect(page.locator('#hi-marks')).toHaveText('그림의 100·150 표시는 그린 중앙까지의 거리(m)예요.');
  await page.keyboard.press('Escape');
});

test('keeps the round after reload and starts a new one on request', async ({ page }) => {
  await open(page);
  await tap(page, 'driver');
  await tap(page, 'putts', 2);
  await showCard(page);
  await pickHole(page, 4);
  await page.reload();
  await expect(page.locator('#hole-title')).toHaveText('5번 홀');
  await expect(page.locator('#sum-strokes')).toHaveText('3');

  // The menu's 새 라운드 says what will happen; its 취소 and the picker's 취소 both keep the round.
  await menu(page, '새 라운드');
  await expect(page.locator('#new-question')).toHaveText('지금 라운드를 지난 라운드에 보관하고 새로 시작할까요?');
  await page.locator('#mp-new').getByRole('button', { name: '취소' }).click();
  await expect(page.locator('#mp-new')).toBeHidden();
  await page.locator('#menu .mi', { hasText: '새 라운드' }).click();
  await page.locator('#new-round').click();
  await expect(page.locator('#menu')).toBeHidden();
  await page.locator('#picker-cancel').click();
  await expect(page.locator('#sum-strokes')).toHaveText('3');
  await menu(page, '새 라운드');
  await page.locator('#new-round').click();
  await page.getByRole('button', { name: '이 코스로 시작' }).click();
  await expect(page.locator('#entry')).toBeVisible();
  await expect(page.locator('#hole-title')).toHaveText('1번 홀');
  await expect(page.locator('#sum-strokes')).toHaveText('0');
});

test('ignores a broken saved round and keeps a newer one aside instead of overwriting it', async ({ page }) => {
  await open(page);
  await page.evaluate((key) => localStorage.setItem(key, '{"version":1,"holes":"x"}'), STORAGE_KEY);
  await page.reload();
  await expect(page.locator('#badge')).toHaveAttribute('data-tone', 'none');
  const future = JSON.stringify({ version: 2, note: 'saved by a newer version' });
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [STORAGE_KEY, future]);
  await page.reload();
  await expect(page.locator('#notice')).toContainText('따로 보관');
  expect(await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY)).toBe(future);
  await page.getByRole('button', { name: '이 코스로 시작' }).click();
  await tap(page, 'driver');
  const all = await page.evaluate(() => Object.fromEntries(Object.entries(localStorage)));
  expect(Object.entries(all).filter(([k]) => k.startsWith('fairway-note:corrupt:')).map(([, v]) => v)).toContain(future);
  expect(JSON.parse(all[STORAGE_KEY]).holes[0].driver).toBe(1);
  await expect(page.locator('#notice')).toBeHidden();
});

test('does not save anything just by opening the page', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#picker')).toBeVisible();
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
  await page.getByRole('button', { name: '이 코스로 시작' }).click();
  expect(await page.evaluate((key) => localStorage.getItem(key) !== null, STORAGE_KEY)).toBe(true);
});

// v39: 다음 홀 is gone; on the last hole the switcher's › turns into 라운드 마치기 (light glass with the lime edge) and
// opens the same finish check.
test('moves between holes, stops at the first, and › on the last hole finishes the round (v39)', async ({ page }) => {
  await open(page);
  await expect(page.locator('#prev-hole')).toBeDisabled();
  await expect(page.locator('#next-hole')).toHaveAccessibleName('다음 홀로 이동');
  await page.locator('#next-hole').click();
  await page.locator('#prev-hole').click();
  await expect(page.locator('#hole-title')).toHaveText('1번 홀');
  await expect(page.locator('#badge')).toHaveAttribute('data-tone', 'none');
  await expect(page.locator('#go-next')).toBeHidden();
  await showCard(page);
  await pickHole(page, 17);
  await expect(page.locator('#next-hole')).toBeEnabled();
  await expect(page.locator('#next-hole')).toHaveAccessibleName('라운드 마치기');
  await expect(page.locator('#next-hole')).toHaveClass(/finish/);
  await expect(page.getByRole('button', { name: '드라이버 하나 빼기' })).toBeDisabled();
  // Nothing recorded: a quick check first, then the summary.
  await next(page).click();
  await expect(page.locator('#check')).toBeVisible();
  await expect(page.locator('#check-sub')).toHaveText('18홀 중 0홀을 기록했어요.');
  await page.getByRole('button', { name: '그대로 마치기' }).click();
  await expect(page.locator('#summary')).toBeVisible();
  await expect(page.locator('#sum-vs')).toHaveText('기록한 홀이 없어요');
  await page.getByRole('button', { name: '요약 닫기' }).click();
  await expect(page.locator('#summary')).toBeHidden();
  await expect(next(page)).toBeFocused();
});

/** Writes holes into the round the picker started (today's, on the default course), then reloads. */
async function seed(page: Page, holes: Record<number, Record<string, number>>, current: number) {
  await page.evaluate(([key, list, at]) => {
    const r = JSON.parse(localStorage.getItem(key as string)!);
    for (const [i, v] of Object.entries(list as Record<string, Record<string, number>>)) Object.assign(r.holes[Number(i)], v);
    r.current = at;
    r.lastEdited = Date.now();
    localStorage.setItem(key as string, JSON.stringify(r));
  }, [STORAGE_KEY, holes, current] as const);
  await page.reload();
  await expect(page.locator('#entry')).toBeVisible();
}

test('the hole number opens a strip of all 18 holes, marking a skipped one, and jumps to a hole', async ({ page }) => {
  await open(page);
  // Holes 1, 2 and 4 recorded, hole 3 skipped, now on hole 5. Hole 2 took 10: triple or worse.
  await seed(page, { 0: { driver: 1, approach: 2, putts: 2 }, 1: { driver: 1, approach: 5, putts: 3, ob: 1 }, 3: { driver: 1, approach: 1, putts: 1 } }, 4);
  const holeBtn = page.locator('#hole-btn');
  await expect(holeBtn).toHaveClass(/missed/);
  await expect(holeBtn).toHaveAttribute('aria-label', /기록 안 한 홀 1개/);
  await expect(page.locator('#prog-n')).toHaveText('3홀까지');
  // The tick bar in the hole button: one tick per hole, the skipped one in sand, this one longer.
  const ticks = page.locator('#ticks i');
  await expect(ticks).toHaveCount(18);
  expect(await ticks.evaluateAll((list) => list.map((t) => t.getAttribute('data-t')).slice(0, 6))).toEqual(['done', 'done', 'miss', 'done', 'cur', 'later']);
  await holeBtn.click();
  const strip = page.locator('#strip');
  await expect(strip).toBeVisible();
  await expect(holeBtn).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#strip-note')).toHaveText('기록 안 한 홀 1개');
  await expect(page.locator('#strip-row .scell[data-jump]')).toHaveCount(18);
  await expect(page.locator('[data-jump="2"]')).toHaveAttribute('data-st', 'missed');
  await expect(page.locator('[data-jump="5"]')).toHaveAttribute('data-st', 'later');
  await expect(page.locator('[data-jump="4"]')).toBeFocused();
  await expect(page.locator('[data-jump="1"] .m')).toHaveAttribute('data-mark', 'triple');
  await expect(page.locator('#strip-row .scell.sub')).toHaveText(['전반18', '후반–']);
  expect(await sideScroll(page)).toBe(0);
  // A cell opens its hole; the badge shows the filled square for triple or worse.
  await page.locator('[data-jump="1"]').click();
  await expect(strip).toBeHidden();
  await expect(page.locator('#hole-title')).toHaveText('2번 홀');
  await expect(holeBtn).toBeFocused();
  await expect(page.locator('#bmark')).toHaveAttribute('data-mark', 'triple');
  // 10 strokes against this hole's par: +5 on a par 5, +6 on a par 4, +7 on a par 3.
  const par = Number((await page.locator('#hole-par').textContent())!.replace('Par ', ''));
  await expect(page.locator('#hole-name')).toHaveText(`+${10 - par}`);
  // Past 더블 the badge reads the score against par (v29), and the full name is read aloud.
  await tap(page, 'putts', 2);
  await page.getByRole('button', { name: '그린까지 하나 빼기' }).click();
  await page.getByRole('button', { name: '그린까지 하나 빼기' }).click();
  await page.getByRole('button', { name: '그린까지 하나 빼기' }).click();
  // v39: a penalty is taken off in 상세, where it is entered, by a long press (no 빼기 there): the seeded OB to 0.
  await modeTab(page, '상세').click();
  await longPressPen(page, 'ob');
  await page.getByRole('button', { name: '0번', exact: true }).click();
  await expect(page.locator('#numpick')).toBeHidden();
  await modeTab(page, '기본').click();
  await page.getByRole('button', { name: '퍼터 하나 빼기' }).click();
  // Now 1 + 2 + 4 = 7 strokes: 트리플 보기 on this par 4 (Everis 새별 2).
  expect(par).toBe(4);
  await expect(page.locator('#hole-name')).toHaveText('+3');
  await expect(page.locator('#badge')).toHaveAttribute('aria-label', '이 홀 7타 트리플 보기');
  // Escape closes the strip and keeps the hole.
  await holeBtn.click();
  await page.keyboard.press('Escape');
  await expect(strip).toBeHidden();
  await expect(holeBtn).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#hole-title')).toHaveText('2번 홀');
});

/** The badge before the first tap: a light ring with Par over the hole's par, read as such. */
async function expectQuiet(page: Page, par: number) {
  await expect(page.locator('#badge')).toHaveAttribute('data-tone', 'none');
  await expect(page.locator('#hole-name')).toHaveText('Par');
  await expect(page.locator('#hole-strokes')).toHaveText(String(par));
  await expect(page.locator('#badge')).toHaveAttribute('aria-label', `이 홀 아직 기록 전, Par ${par}`);
}

test('› on a hole with nothing recorded says it is left blank, and 되돌리기 at the tab row goes back to it (v39, v51)', async ({ page }) => {
  await open(page);
  const go = page.locator('#undo');
  await next(page).click();
  await expect(page.locator('#hole-title')).toHaveText('2번 홀');
  await expect(page.locator('#announce')).toContainText('1번 홀은 비워 두고 넘어가요');
  // v51: 되돌리기 at the card's tab row names the hole left blank, and the chip row stays whole in view.
  await expect(go).toHaveAccessibleName('1번 홀 비워 두고 넘어감 되돌리기');
  await expect(page.locator('#undo-said')).toHaveText('1번 홀');
  await expect(page.locator('#hole-info')).toBeVisible();
  await expect(page.locator('#info-btn')).toBeVisible();
  await go.click();
  await expect(page.locator('#hole-title')).toHaveText('1번 홀');
  await expect(page.locator('#hole-btn')).toBeFocused();
  await expect(go).toBeHidden();
  // A recorded hole moves on with nothing offered (the move ends its last tap's 되돌리기); a hole the arrow leaves blank
  // offers its own.
  await tap(page, 'driver');
  await tap(page, 'putts');
  await next(page).click();
  await expect(page.locator('#hole-title')).toHaveText('2번 홀');
  await expect(go).toBeHidden();
  await page.getByRole('button', { name: '다음 홀로 이동' }).click();
  await expect(page.locator('#hole-title')).toHaveText('3번 홀');
  await expect(go).toHaveAccessibleName('2번 홀 비워 두고 넘어감 되돌리기');
});

test('the progress chip says how far the round has come, and 홀 안내 keeps its place from hole to hole', async ({ page }) => {
  await open(page);
  const infoRight = async () => { const b = (await page.locator('#info-btn').boundingBox())!; return b.x + b.width; };
  const first = await infoRight();
  await tap(page, 'driver');
  await tap(page, 'approach');
  await tap(page, 'putts', 2);
  await next(page).click();
  await expect(page.locator('#prog-n')).toHaveText('1홀까지');
  await expect(page.locator('#prog-p')).toHaveText('파 대비 이븐');
  expect(Math.abs((await infoRight()) - first)).toBeLessThanOrEqual(1);
  await pickHole(page, 4);
  expect(Math.abs((await infoRight()) - first)).toBeLessThanOrEqual(1);
});

test('uses three weights on 기록: values bold, labels medium in muted ink, helper text regular', async ({ page }) => {
  await open(page);
  const style = (selector: string) => page.locator(selector).first().evaluate((el) => { const s = getComputedStyle(el); return [s.fontWeight, s.color]; });
  expect((await style('#count-driver'))[0]).toBe('800');
  expect((await style('#hole-n'))[0]).toBe('800');
  // v39: the card is deep glass and retints its own tokens, its muted ink a soft white (66%); read it there.
  const muted = await page.locator('#sheet').evaluate((sheet) => {
    const probe = document.createElement('i');
    probe.style.color = 'var(--muted)';
    sheet.append(probe);
    const colour = getComputedStyle(probe).color;
    probe.remove();
    return colour;
  });
  expect(muted).toBe('rgba(244, 247, 240, 0.66)');
  // v60: 기본's chips say the club by name (the user's pick), in the card's white as 상세's 세컨 and 어프로치 always have.
  expect(await style('.club-lbl .club-name')).toEqual(['600', 'rgb(244, 247, 240)']);
  expect(await style('#stake-ob .pen-lbl')).toEqual(['600', muted]);
  expect((await style('#hole-par'))[0]).toBe('600');
  expect((await style('.mode'))[0]).toBe('600');
  expect((await style('.tab-label'))[0]).toBe('600');
  expect((await style('#tab-entry .tab-label'))[0]).toBe('600');
  await page.getByRole('button', { name: '상세', exact: true }).click();
  expect(await style('.tee-t')).toEqual(['600', muted]);
  expect((await style('#tee-val'))[0]).toBe('400');
  await page.getByRole('button', { name: '페어웨이' }).click();
  expect((await style('#tee-val'))[0]).toBe('800');
});

/** Holds the pointer on a club's count until the 0 … 5+ picker opens, then lets go. */
async function longPress(page: Page, key: string) {
  const box = (await page.locator(`#count-${key}`).boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await expect(page.locator('#numpick')).toBeVisible();
  await page.mouse.up();
}

test('a long press on a count sets it straight to 0 … 5+, and 되돌리기 takes it back', async ({ page }) => {
  await open(page);
  await longPress(page, 'driver');
  await expect(page.locator('#np-title')).toHaveText('드라이버 몇 번 쳤나요?');
  await expect(page.locator('#np-row button')).toHaveText(['0', '1', '2', '3', '4', '5+']);
  await expect(page.getByRole('button', { name: '0번', exact: true })).toBeFocused();
  // Letting go is not a stroke.
  await expect(count(page, 'driver')).toHaveText('0');
  await page.getByRole('button', { name: '3번', exact: true }).click();
  await expect(page.locator('#numpick')).toBeHidden();
  await expect(count(page, 'driver')).toHaveText('3');
  await expect(page.locator('#hole-strokes')).toHaveText('3');
  await expect(page.locator('#undo-said')).toHaveText('드라이버 3으로');
  await expect(page.locator('#undo')).toHaveAccessibleName('1번 홀 드라이버 3으로 바꿈 되돌리기');
  await expect(page.getByRole('button', { name: '드라이버 하나 더하기' })).toBeFocused();
  await page.getByRole('button', { name: '되돌리기' }).click();
  await expect(count(page, 'driver')).toHaveText('0');
  // 5+ is five; a short tap still counts one; Escape leaves the count as it was.
  await longPress(page, 'putts');
  await page.getByRole('button', { name: '5번 이상' }).click();
  await expect(count(page, 'putts')).toHaveText('5');
  await tap(page, 'putts');
  await expect(count(page, 'putts')).toHaveText('6');
  await longPress(page, 'putts');
  await expect(page.getByRole('button', { name: '5번 이상' })).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape');
  await expect(page.locator('#numpick')).toBeHidden();
  await expect(count(page, 'putts')).toHaveText('6');
  expect((await stored(page)).holes[0].putts).toBe(6);
});

/** Holds the pointer on a penalty until the same 0 … 5+ picker opens, then lets go. */
async function longPressPen(page: Page, key: 'ob' | 'hazard' | 'bunker') {
  const box = (await page.locator(`#stake-${key} .pen-icon`).boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await expect(page.locator('#numpick')).toBeVisible();
  await page.mouse.up();
}

test('a long press on a penalty in 상세 sets its count straight away, and a tap still adds one (v39)', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: '상세', exact: true }).click();
  await tap(page, 'ob', 2);
  await expect(page.locator('#stake-ob .pen-count')).toHaveText('2');
  await expect(page.locator('#stake-ob')).toHaveAttribute('aria-describedby', 'lp-hint-pen');
  await longPressPen(page, 'ob');
  await expect(page.locator('#np-title')).toHaveText('OB 몇 번 났나요?');
  await expect(page.getByRole('button', { name: '2번', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: '2번', exact: true })).toBeFocused();
  // Letting go adds nothing.
  await expect(page.locator('#stake-ob .pen-count')).toHaveText('2');
  await page.getByRole('button', { name: '0번', exact: true }).click();
  await expect(page.locator('#numpick')).toBeHidden();
  await expect(page.locator('#stake-ob .pen-count')).toBeHidden();
  await expect(page.locator('#badge')).toHaveAttribute('data-tone', 'none');
  await expect(page.locator('#undo-said')).toHaveText('OB 0으로');
  await expect(page.locator('#stake-ob')).toBeFocused();
  expect((await stored(page)).holes[0].ob).toBe(0);
  // 벙커 and 해저드 too (v39: penalties are in 상세 only, so v38's 해저드 in 기본 is gone); a short tap still adds one.
  await longPressPen(page, 'bunker');
  await expect(page.locator('#np-title')).toHaveText('벙커에 몇 번 들어갔나요?');
  await page.getByRole('button', { name: '3번', exact: true }).click();
  await longPressPen(page, 'hazard');
  await page.getByRole('button', { name: '1번', exact: true }).click();
  await tap(page, 'hazard');
  expect((await stored(page)).holes[0]).toMatchObject({ ob: 0, hazard: 2, bunker: 3 });
  // 되돌리기 takes off the 해저드 just tapped (v39: no 빼기 in 상세).
  await page.getByRole('button', { name: '되돌리기' }).click();
  await expect(page.locator('#stake-hazard .pen-count')).toHaveText('1');
  expect((await stored(page)).holes[0].hazard).toBe(1);
});

test('a long press is not a swipe: moving the mouse across 기록 afterwards does not slide the sheet or swallow 되돌리기', async ({ page }) => {
  await open(page);
  const start = (await page.locator('#count-driver').boundingBox())!;
  await longPress(page, 'driver');
  await page.getByRole('button', { name: '3번', exact: true }).click();
  await expect(count(page, 'driver')).toHaveText('3');
  // The long press's release landed on the picker, outside 기록. A mouse then moving sideways from where the press
  // began, with no button held (as on the way to 되돌리기 when wider type puts it further right), is not a swipe: it
  // neither slides the sheet nor eats the next click.
  await page.mouse.move(start.x + start.width / 2 + 120, start.y + start.height / 2);
  await page.mouse.move(start.x + start.width / 2 + 160, start.y + start.height / 2);
  expect(await page.locator('#sheet').evaluate((el) => getComputedStyle(el).transform)).toBe('none');
  await page.getByRole('button', { name: '되돌리기' }).click();
  await expect(count(page, 'driver')).toHaveText('0');
  await expect(page.locator('#hole-title')).toHaveText('1번 홀');
});

test('큰 글씨 in the menu makes the numbers larger, stays after a reload, and still fits small phones', async ({ page }) => {
  await open(page);
  const size = () => page.locator('#count-driver').evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  const before = await size();
  await menu(page);
  const sw = page.getByRole('switch', { name: /큰 글씨/ });
  await expect(sw).toHaveAttribute('aria-checked', 'false');
  await sw.click();
  await expect(sw).toHaveAttribute('aria-checked', 'true');
  await closeMenu(page);
  expect(await size()).toBeGreaterThan(before);
  // Kept in the prefs key beside the course choice.
  const prefs = JSON.parse((await page.evaluate((key) => localStorage.getItem(key), PREFS_KEY))!);
  expect(prefs.big).toBe(true);
  expect(prefs.course).toBeTruthy();
  await page.reload();
  await expect(page.locator('body')).toHaveClass(/big/);
  for (const [width, height] of [[375, 667], [375, 553], [360, 640]]) {
    await page.setViewportSize({ width, height });
    expect(await sideScroll(page), `${width}×${height}`).toBe(0);
    expect(await page.locator('#sheet').evaluate((el) => el.scrollHeight - el.clientHeight), `${width}×${height}`).toBeLessThanOrEqual(1);
  }
  // 앱 정보 says what the app promises.
  await menu(page, '앱 정보');
  await expect(page.locator('#mp-about .promise li')).toHaveCount(4);
  await expect(page.locator('#mp-about')).toContainText('계정, 광고, 구독이 없어요.');
});

test('a coach mark on hole 1 of the first round explains the long press once, and never comes back', async ({ page }) => {
  await open(page);
  const coach = page.locator('#coach');
  await expect(coach).toBeVisible();
  await expect(coach).toHaveText('숫자를 길게 누르면 바로 골라요');
  await expect(page.locator('#count-driver')).toBeHidden();
  expect(await sideScroll(page)).toBe(0);
  await tap(page, 'driver');
  await expect(coach).toBeHidden();
  await expect(page.locator('#count-driver')).toBeVisible();
  // Seen is kept in the prefs key beside the course choice; no new storage key.
  const prefs = JSON.parse((await page.evaluate((key) => localStorage.getItem(key), PREFS_KEY))!);
  expect(prefs.coach).toBe(true);
  expect(prefs.course).toBeTruthy();
  await page.getByRole('button', { name: '되돌리기' }).click();
  await page.reload();
  await expect(page.locator('#badge')).toHaveAttribute('data-tone', 'none');
  await expect(coach).toBeHidden();
  expect(await page.evaluate(() => Object.keys(localStorage).sort())).toEqual([PREFS_KEY, STORAGE_KEY].sort());
});

test('once a round is kept, 지난 라운드 suggests the home screen in one line, until 알겠어요', async ({ page }) => {
  await open(page);
  const card = page.locator('#home-card');
  await showPast(page);
  await expect(card).toBeHidden();
  await seed(page, { 0: { driver: 1, approach: 1, putts: 2 } }, 1);
  await showCard(page);
  await page.locator('#finish-round').click();
  await page.getByRole('button', { name: '그대로 마치기' }).click();
  await page.getByRole('button', { name: '지난 라운드에 보관' }).click();
  await expect(page.locator('#hist-view')).toBeVisible();
  // First a calm backup reminder, alone; saving downloads the backup file and says so.
  const reminder = page.locator('#backup-card');
  await expect(reminder).toBeVisible();
  await expect(page.locator('#bk-h')).toHaveText('라운드를 보관했어요');
  await expect(card).toBeHidden();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: '백업 파일 저장' }).first().click();
  expect((await download).suggestedFilename()).toMatch(/^fairway-note-backup-\d{4}-\d{2}-\d{2}\.json$/);
  await expect(page.locator('#bk-h')).toHaveText('백업 파일을 저장했어요');
  await page.getByRole('button', { name: '닫기', exact: true }).click();
  await expect(reminder).toBeHidden();
  await expect(card).toBeVisible();
  await expect(card.locator('h3')).toHaveText('홈 화면에 추가하면 기록이 더 오래 남아요');
  await expect(page.locator('#hc-more')).toBeHidden();
  await page.getByRole('button', { name: '방법 보기' }).click();
  await expect(page.locator('#hc-more .steps li')).toHaveCount(2);
  // Chrome's ⋮ menu (v25): the set's dots (v54; Tabler's dots-vertical before), since the bundled font has no ⋮, centred on the words beside it.
  const android = page.locator('#hc-more .steps li').nth(1);
  await expect(android).not.toContainText('⋮');
  const kebab = await android.evaluate((li) => {
    const svg = li.querySelector('svg[data-icon="dots"]')!;
    const text = [...li.childNodes].find((node) => node.nodeType === Node.TEXT_NODE && node.textContent!.includes('메뉴'))!;
    const range = document.createRange();
    const at = text.textContent!.indexOf('메뉴');
    range.setStart(text, at);
    range.setEnd(text, at + 2);
    const icon = svg.getBoundingClientRect();
    const words = range.getBoundingClientRect();
    return { shapes: svg.children.length, off: (icon.top + icon.bottom) / 2 - (words.top + words.bottom) / 2, height: icon.height, line: words.height };
  });
  expect(kebab.shapes).toBe(3);
  expect(Math.abs(kebab.off)).toBeLessThanOrEqual(1);
  expect(kebab.height).toBeLessThanOrEqual(kebab.line);
  await expect(page.getByRole('button', { name: '접기' })).toHaveAttribute('aria-expanded', 'true');
  expect(await sideScroll(page)).toBe(0);
  await page.getByRole('button', { name: '알겠어요' }).click();
  await expect(card).toBeHidden();
  // Put away for good, in the prefs key.
  expect(JSON.parse((await page.evaluate((key) => localStorage.getItem(key), PREFS_KEY))!).home).toBe(true);
});

test('a 9-hole round from the picker: one nine on every screen, saved and kept as "… 9홀"', async ({ page }) => {
  await page.goto('/');
  const len = page.locator('#picker-len');
  await expect(len.getByRole('button', { name: '18홀' })).toHaveAttribute('aria-pressed', 'true');
  await len.getByRole('button', { name: '9홀' }).click();
  await expect(len.getByRole('button', { name: '9홀' })).toHaveAttribute('aria-pressed', 'true');
  // The sheet's title is the course alone (v23); the nine to play is the row under it.
  await expect(page.locator('#picker-label')).toHaveText('에버리스 골프리조트');
  // No 후반: one row, named 코스.
  await expect(page.locator('#picker-front-label')).toHaveText('코스');
  await expect(page.locator('#picker-back-label')).toHaveCount(0);
  await expect(page.locator('#picker-chosen [data-nine="saebyul"]')).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('#picker-chosen')).toContainText('Par 36');
  await page.locator('#picker-chosen [data-nine="lake"]').click();
  await expect(page.locator('#picker-chosen [data-nine="lake"]')).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('#picker-label')).toHaveText('에버리스 골프리조트');
  expect(await sideScroll(page)).toBe(0);
  await page.getByRole('button', { name: '이 코스로 시작' }).click();
  const saved = await stored(page);
  expect(saved.holes).toHaveLength(9);
  expect(saved.course).toEqual({ id: 'everis', name: '에버리스 골프리조트', front: '레이크', back: '' });
  expect(JSON.parse((await page.evaluate((key) => localStorage.getItem(key), PREFS_KEY))!).holes).toBe(9);
  await expect(page.locator('#ticks i')).toHaveCount(9);
  // Four strokes on each of the nine holes (the first column reads 티샷 on a par 3, so tap by place).
  const plus = (key: string) => page.locator(`.club-${key} .plus`).click();
  for (let k = 0; k < 9; k++) {
    await plus('driver');
    await plus('approach');
    await plus('putts');
    await plus('putts');
    if (k < 8) await next(page).click();
  }
  await expect(page.locator('#hole-title')).toHaveText('9번 홀');
  // v39: › stays and finishes the round on the last hole.
  await expect(next(page)).toHaveAccessibleName('라운드 마치기');
  await page.locator('#hole-btn').click();
  await expect(page.locator('#strip-row .scell[data-jump]')).toHaveCount(9);
  await expect(page.locator('#strip-row .scell.sub')).toHaveText(['합계36']);
  await page.keyboard.press('Escape');
  // 코스 바꾸기 keeps the round's nine holes: no 18홀/9홀 there.
  await menu(page, '코스 바꾸기');
  await page.locator('#change-course').click();
  await expect(page.locator('#picker')).toBeVisible();
  await expect(len).toBeHidden();
  // In the toggle's place, the round's fixed nine holes.
  await expect(page.locator('#picker-holes')).toHaveText('9홀');
  await page.locator('#picker-cancel').click();
  await showCard(page);
  await expect(page.locator('#scorecard .nine-tbl')).toHaveCount(1);
  await expect(page.locator('#scorecard .nt-h b')).toHaveText('레이크');
  await expect(page.locator('#scorecard .ct-sum .c-hole')).toHaveText(['9홀']);
  // Every hole recorded and putted: the summary opens at once.
  await page.locator('#finish-round').click();
  await expect(page.locator('#summary')).toBeVisible();
  await expect(page.locator('#sum-title')).toHaveText('9홀 라운드 요약');
  await expect(page.locator('#sum-sub')).toContainText('에버리스 골프리조트 레이크 9홀');
  await expect(page.locator('#sum-count')).toHaveText('9홀을 모두 기록했어요');
  await expect(page.locator('#sum-total')).toHaveText('36');
  // One nine: its row alone, with no other nine to set a total beside (v64: the totals end the holes' rows).
  await expect(page.locator('#sum-holes ol')).toHaveCount(1);
  await expect(page.locator('#sum-holes .sum')).toHaveCount(0);
  await page.getByRole('button', { name: '지난 라운드에 보관' }).click();
  await expect(page.locator('#history-list .past-item')).toContainText(['레이크 9홀']);
  // The next round offers nine holes again.
  await page.getByRole('button', { name: '코스 고르고 시작' }).click();
  await expect(len.getByRole('button', { name: '9홀' })).toHaveAttribute('aria-pressed', 'true');
});

/** Presses Tab `times` times and checks focus never leaves `dialog` for the page behind it. */
async function focusStaysIn(page: Page, dialog: string, times = 12) {
  for (let k = 0; k < times; k++) {
    await page.keyboard.press('Tab');
    const inside = await page.evaluate((id) => {
      const el = document.activeElement;
      return el === document.body || el === null || document.getElementById(id)!.contains(el);
    }, dialog);
    expect(inside, `Tab ${k + 1} in #${dialog}`).toBe(true);
  }
}

test('names every control and value for screen readers, keeps focus in each popover and gives it back', async ({ page }) => {
  await open(page);
  // Each pill: a group named for its club, + and − by name, and the count read with the club.
  for (const club of ['드라이버', '그린까지', '퍼터']) {
    const group = page.getByRole('group', { name: club, exact: true });
    await expect(group.getByRole('button', { name: `${club} 하나 더하기` })).toBeVisible();
    await expect(group.getByRole('button', { name: `${club} 하나 빼기` })).toBeVisible();
    await expect(group.getByText(`${club} 0`, { exact: true })).toBeAttached();
  }
  await tap(page, 'driver');
  await tap(page, 'approach', 2);
  await tap(page, 'putts', 2);
  await expect(page.getByRole('group', { name: '그린까지', exact: true }).getByText('그린까지 2', { exact: true })).toBeAttached();
  // The digit itself is hidden from screen readers, so nothing reads a bare "2".
  await expect(page.locator('#count-approach')).toHaveAttribute('aria-hidden', 'true');
  // The badge reads the hole's score in one phrase.
  await expect(page.getByRole('img', { name: '이 홀 5타 보기' })).toBeVisible();

  // The hole button names the hole and the progress the tick bar draws; the strip is a list of holes.
  const holeBtn = page.getByRole('button', { name: /^1번 홀, Par 4\. 홀 목록, 1홀 기록$/ });
  await expect(holeBtn).toBeVisible();
  await expect(page.locator('#ticks')).toHaveAttribute('aria-hidden', 'true');
  await holeBtn.click();
  const strip = page.getByRole('dialog', { name: '홀 목록' });
  await expect(strip).toBeVisible();
  const list = strip.getByRole('list', { name: '홀 목록' });
  await expect(list.getByRole('listitem')).toHaveCount(20);
  await expect(list.getByRole('button', { name: '1번 홀 Par 4, 5타 보기' })).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(list.getByRole('button', { name: /^2번 홀 Par 4, 기록 없음$/ })).toBeFocused();
  await page.keyboard.press('End');
  await expect(list.getByRole('button', { name: /^18번 홀/ })).toBeFocused();
  await page.keyboard.press('Home');
  await expect(list.getByRole('button', { name: /^1번 홀/ })).toBeFocused();
  await focusStaysIn(page, 'strip');
  await page.keyboard.press('Escape');
  await expect(strip).toBeHidden();
  await expect(page.locator('#hole-btn')).toBeFocused();

  // 홀 안내: focus moves in, stays in, and comes back to the chip.
  const info = page.getByRole('button', { name: /^홀 안내/ });
  await info.click();
  await expect(page.getByRole('dialog', { name: '1번 홀 안내' })).toBeVisible();
  await focusStaysIn(page, 'hole-pop');
  await page.keyboard.press('Escape');
  await expect(info).toBeFocused();

  // The menu and the finish check do the same.
  await page.getByRole('button', { name: '메뉴' }).click();
  await focusStaysIn(page, 'menu');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: '메뉴' })).toBeFocused();
  await showCard(page);
  await page.locator('#finish-round').click();
  await expect(page.getByRole('dialog', { name: '라운드를 마칠까요?' })).toBeVisible();
  await focusStaysIn(page, 'check');
  await page.keyboard.press('Escape');
  await expect(page.locator('#finish-round')).toBeFocused();
});

test('큰 글씨 keeps every target on 기록 at least 48px in both modes', async ({ page }) => {
  await open(page);
  await menu(page);
  await page.getByRole('switch', { name: /큰 글씨/ }).click();
  await closeMenu(page);
  // A target's box, grown by an invisible ::after touch area where it has one.
  const target = (selector: string) => page.locator(selector).first().evaluate((el) => {
    const r = el.getBoundingClientRect();
    const after = getComputedStyle(el, '::after');
    const grow = (v: string) => (after.content !== 'none' && after.position === 'absolute' ? Math.max(0, -parseFloat(v) || 0) : 0);
    return { w: r.width + grow(after.left) + grow(after.right), h: r.height + grow(after.top) + grow(after.bottom) };
  });
  const selectors = ['#prev-hole', '#next-hole', '#hole-btn', '#info-btn', '.club-driver .plus', '.club-driver .minus', '.club-putts .plus', '#stake-ob', '#stake-hazard', 'button[data-mode="basic"]', 'button[data-mode="detail"]', '#mode-voice', '#tab-card'];
  for (const [width, height] of [[375, 667], [375, 553]]) {
    await page.setViewportSize({ width, height });
    for (const mode of ['기본', '상세']) {
      await page.getByRole('button', { name: mode, exact: true }).click();
      for (const selector of selectors) {
        // 상세 on a short screen moves the header row aside (Par and length go under the hole number), 홀 안내 with it.
        if (selector === '#info-btn' && mode === '상세' && height < 600) {
          await expect(page.locator(selector)).toBeHidden();
          continue;
        }
        // v39: OB and 해저드 are in 상세 only (the user's call); in 기본 they are not on screen at all.
        if (selector.startsWith('#stake-') && mode === '기본') {
          await expect(page.locator(selector)).toBeHidden();
          continue;
        }
        const box = await target(selector);
        expect(Math.min(box.w, box.h), `${selector} in ${mode} at ${width}×${height}`).toBeGreaterThanOrEqual(48);
      }
    }
    await page.getByRole('button', { name: '기본', exact: true }).click();
  }
});

test('finishing with one whole nine offers a 9-hole round, and its summary leaves the other nine out', async ({ page }) => {
  await open(page);
  await seed(page, Object.fromEntries(Array.from({ length: 9 }, (_, i) => [i, { driver: 1, approach: 1, putts: 2 }])), 8);
  await showCard(page);
  await expect(page.locator('#legend li')).toHaveCount(7);
  await expect(page.locator('#legend')).toContainText('트리플 이상');
  await page.locator('#finish-round').click();
  await expect(page.locator('#check-title')).toHaveText('9홀 라운드로 마칠까요?');
  await expect(page.locator('#check-sub')).toHaveText('새별 9홀을 모두 기록했어요. 레이크는 기록이 없어요.');
  await expect(page.locator('#check-list')).toBeHidden();
  await page.getByRole('button', { name: '9홀 라운드로 마치기' }).click();
  await expect(page.locator('#summary')).toBeVisible();
  await expect(page.locator('#sum-title')).toHaveText('9홀 라운드 요약');
  await expect(page.locator('#sum-count')).toHaveText('새별 9홀을 모두 기록했어요');
  // One nine: its row alone, with no other nine to set a total beside (v64: the totals end the holes' rows).
  await expect(page.locator('#sum-holes ol')).toHaveCount(1);
  await expect(page.locator('#sum-holes .sum')).toHaveCount(0);
  await page.getByRole('button', { name: '요약 닫기' }).click();
  // Or go on with the other nine.
  await page.locator('#finish-round').click();
  await page.getByRole('button', { name: '레이크 이어서 기록' }).click();
  await expect(page.locator('#entry')).toBeVisible();
  await expect(page.locator('#hole-title')).toHaveText('10번 홀');
});

test('sums up the round on 라운드 마치기 and keeps it among past rounds, then waits for the next course', async ({ page }) => {
  await open(page);
  // 1: par in 4; 2: birdie in 3 with a fairway tee shot; 3 (par 5): 7 with an OB.
  await tap(page, 'driver');
  await tap(page, 'approach');
  await tap(page, 'putts', 2);
  await next(page).click();
  await detailMode(page);
  await page.getByRole('button', { name: '페어웨이' }).click();
  // In 상세 the second shot is a 세컨 (v28).
  await tap(page, 'second');
  await tap(page, 'putts');
  await page.getByRole('button', { name: '기본', exact: true }).click();
  await next(page).click();
  await tap(page, 'driver');
  await tap(page, 'ob');
  await tap(page, 'approach', 3);
  await tap(page, 'putts', 2);
  await showCard(page);
  await page.locator('#finish-round').click();
  // 15 holes are blank: the quick check names them, and 그대로 마치기 goes on to the summary.
  await expect(page.locator('#check-list li')).toHaveText(['기록 안 한 홀 15개4–18번 홀. 그대로 마치면 기록한 홀만 계산해요.']);
  await page.getByRole('button', { name: '그대로 마치기' }).click();
  const summary = page.locator('#summary');
  await expect(summary).toBeVisible();
  await expect(page.locator('#sum-total')).toHaveText('14');
  await expect(page.locator('#sum-vs')).toHaveText('파 대비 +1');
  await expect(page.locator('#sum-count')).toHaveText('3홀만 기록했어요. 기록한 홀만 계산해요');
  await expect(page.locator('#sum-marks li')).toHaveText(['0이글', '1버디', '1파', '0보기', '1더블', '0트리플+트리플 이상']);
  // v64: the nine's total ends its row of holes (it was a tile until v63).
  await expect(page.locator('#sum-holes .sum')).toHaveText(['전반 14타, 파 대비 +114타+1']);
  // A rate from fewer than three says the count alone (v29): 1/1, not 100%.
  await expect(page.locator('#sum-stats div', { hasText: '페어웨이 안착' }).locator('dd')).toHaveText('1/1');
  await expect(page.locator('#sum-stats')).toContainText('벌타OB 1해저드 0');
  await expect(page.locator('#sum-stats')).toContainText('베스트 홀2번 홀버디');
  await expect(page.locator('#sum-insight')).toContainText('타수를 가장 많이 잃은 곳');
  // The whole summary fits a 375×667 screen.
  await page.setViewportSize({ width: 375, height: 667 });
  expect(await summary.evaluate((el) => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(1);
  const mail = new URL((await page.locator('#sum-mail').getAttribute('href'))!);
  expect(mail.protocol).toBe('mailto:');
  expect(await sideScroll(page)).toBe(0);
  await page.getByRole('button', { name: '지난 라운드에 보관' }).click();
  await expect(summary).toBeHidden();
  await expect(page.locator('#hist-view')).toBeVisible();
  await expect(page.locator('#history-list .past-item')).toHaveCount(1);
  await expect(page.locator('#now-title')).toHaveText('다음 라운드');
  // Nothing is saved as a round until the next course is chosen; 기록 opens the picker, and 닫기 stays here.
  expect(await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY)).toBeNull();
  await tab(page, '기록').click();
  await expect(page.locator('#picker')).toBeVisible();
  await page.getByRole('button', { name: '닫기' }).click();
  await expect(page.locator('#hist-view')).toBeVisible();
  await page.getByRole('button', { name: '코스 고르고 시작' }).click();
  await page.getByRole('button', { name: '이 코스로 시작' }).click();
  await expect(page.locator('#entry')).toBeVisible();
  await expect(page.locator('#hole-title')).toHaveText('1번 홀');
  await expect(page.locator('#history-list .past-item')).toHaveCount(1);
});

test('calls the first column 티샷 on a par 3', async ({ page }) => {
  await open(page);
  await expect(page.locator('.club-driver .club-name')).toHaveText('드라이버');
  for (let i = 0; i < 3; i++) await page.locator('#next-hole').click();
  await expect(page.locator('#hole-par')).toHaveText('Par 3');
  await expect(page.locator('.club-driver .club-name')).toHaveText('티샷');
  await page.getByRole('button', { name: '티샷 하나 더하기' }).click();
  await expect(page.locator('#announce')).toHaveText('4번 홀 티샷 1, 1타');
  await expect(page.locator('#undo-said')).toHaveText('티샷 +1');
  await expect(page.locator('#undo')).toHaveAccessibleName('4번 홀 티샷 +1 되돌리기');
  expect((await stored(page)).holes[3].driver).toBe(1);
  await page.locator('#next-hole').click();
  await expect(page.locator('.club-driver .club-name')).toHaveText('드라이버');
});

test('swipes sideways to the next or previous hole without pressing the button it started on', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await open(page);
  const sheet = (await page.locator('#sheet').boundingBox())!;
  const mid = sheet.y + sheet.height / 2;
  /** A drag from (x, y) by dx, dy; a slow one rests before letting go, so it is not a flick. */
  const drag = async (x: number, y: number, dx: number, dy = 6, slow = false) => {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + dx / 2, y + dy / 2, { steps: 4 });
    await page.mouse.move(x + dx, y + dy, { steps: 4 });
    if (slow) await page.waitForTimeout(300);
    await page.mouse.up();
    await expect(page.locator('.ghost')).toHaveCount(0);
  };
  const title = page.locator('#hole-title');
  const offset = () => page.locator('#sheet-wrap').evaluate((el) => el.style.transform);
  // Starting on the approach +, a left swipe goes to hole 2 and adds nothing.
  const plus = (await page.locator('.club-approach .plus').boundingBox())!;
  await drag(plus.x + plus.width / 2, plus.y + plus.height / 2, -160);
  await expect(title).toHaveText('2번 홀');
  await expect(page.locator('#announce')).toHaveText('2번 홀, Par 4');
  expect((await stored(page)).holes[0].approach).toBe(0);
  await drag(60, mid, 260);
  await expect(title).toHaveText('1번 홀');
  // Past the first hole the sheet springs back.
  await drag(60, mid, 260);
  await expect(title).toHaveText('1번 홀');
  await expect.poll(offset).toBe('');
  // A short slow drag, or a mostly vertical one, changes nothing.
  await drag(240, mid, -40, 4, true);
  await expect(title).toHaveText('1번 홀');
  await drag(200, mid, -20, 90);
  await expect(title).toHaveText('1번 홀');
  await expect.poll(offset).toBe('');
  // A plain tap still counts.
  await tap(page, 'driver');
  await expect(count(page, 'driver')).toHaveText('1');
});

// v51: a penalty entered in 상세 is taken back from 기본 too, where the penalty row is hidden: focus then goes to the
// hole ring. (Until v50 the toast took it back for four seconds; 되돌리기's place and timing are tested on their own.)
test('takes back a penalty entered in 상세 from 기본, focus on the hole ring where the penalty row is hidden (v51)', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await open(page);
  const go = page.locator('#undo');
  await tap(page, 'driver');
  await tap(page, 'ob');
  await expect(page.locator('#entry')).toHaveAttribute('data-mode', 'basic');
  await expect(go).toHaveAccessibleName('1번 홀 OB +1 되돌리기');
  await expect(page.locator('#undo-said')).toHaveText('OB +1');
  await go.click();
  await expect(go).toBeHidden();
  await expect(page.locator('#announce')).toHaveText('되돌렸어요: 1번 홀 OB +1');
  expect((await stored(page)).holes[0]).toMatchObject({ driver: 1, ob: 0 });
  await expect(page.locator('#hole-btn')).toBeFocused();
});

/**
 * v51: 되돌리기 waits for the next input or a hole move, not four seconds. Its name says the hole and what changed
 * ("1번 홀 퍼터 +1 되돌리기"), one at a time for the last change, and taking a change back puts focus on what it took
 * back. Found by its name wherever it sits; its place is checked with the layout.
 */
test('되돌리기 waits for the next input or hole move, names the hole and the change, and focuses what it took back (v51)', async ({ page }) => {
  await page.clock.install();
  await open(page);
  const undo = (what: string) => page.getByRole('button', { name: `${what} 되돌리기`, exact: true });
  const offered = page.getByRole('button', { name: /되돌리기$/ });
  await tap(page, 'driver');
  await expect(undo('1번 홀 드라이버 +1')).toBeVisible();
  // No timer: ten seconds on, it still waits.
  await page.clock.fastForward(10_000);
  await expect(undo('1번 홀 드라이버 +1')).toBeVisible();
  // The next input takes its place: one at a time, for the last change.
  await tap(page, 'putts');
  await expect(offered).toHaveCount(1);
  await expect(undo('1번 홀 퍼터 +1')).toBeVisible();
  // 기본 · 상세 and a look at 스코어카드 are not inputs: it stays.
  await modeTab(page, '상세').click();
  await expect(undo('1번 홀 퍼터 +1')).toBeVisible();
  await modeTab(page, '기본').click();
  await showCard(page);
  await showEntry(page);
  await expect(undo('1번 홀 퍼터 +1')).toBeVisible();
  // Taken back: the count and the saved hole, a word for the screen reader, and focus on that capsule's +.
  await undo('1번 홀 퍼터 +1').click();
  await expect(count(page, 'putts')).toHaveText('0');
  expect((await stored(page)).holes[0]).toMatchObject({ driver: 1, putts: 0 });
  await expect(page.locator('#announce')).toContainText('되돌렸어요');
  await expect(page.locator('.club-putts .plus')).toBeFocused();
  await expect(offered).toHaveCount(0);
  // A minus is taken back the same way, focus on the capsule's + too.
  await page.getByRole('button', { name: '드라이버 하나 빼기' }).click();
  await undo('1번 홀 드라이버 −1').click();
  await expect(count(page, 'driver')).toHaveText('1');
  await expect(page.locator('.club-driver .plus')).toBeFocused();
  // A penalty (상세) is taken back to its button. The penalty row has no 빼기 of its own (the user's call, v39), and the
  // hidden one is gone.
  await modeTab(page, '상세').click();
  await page.getByRole('button', { name: 'OB 하나 더하기' }).click();
  await undo('1번 홀 OB +1').click();
  await expect(page.locator('#stake-ob .pen-count')).toHaveClass(/zero/);
  await expect(page.locator('#stake-ob')).toBeFocused();
  await expect(page.locator('#pen-undo')).toHaveCount(0);
  await modeTab(page, '기본').click();
  // A hole move takes it away.
  await tap(page, 'putts');
  await expect(undo('1번 홀 퍼터 +1')).toBeVisible();
  await next(page).click();
  await expect(page.locator('#hole-title')).toHaveText('2번 홀');
  await expect(offered).toHaveCount(0);
  // Leaving hole 2 blank: the 되돌리기 its move made outlasts that move, and goes with the next one.
  await next(page).click();
  await expect(page.locator('#hole-title')).toHaveText('3번 홀');
  await expect(offered).toHaveCount(1);
  await page.getByRole('button', { name: '이전 홀' }).click();
  await expect(page.locator('#hole-title')).toHaveText('2번 홀');
  await expect(offered).toHaveCount(0);
});

/** The left edge of the words in `selector` (a tab's word, not its padded box). */
const wordLeft = (page: Page, selector: string) => page.locator(selector).first().evaluate((el) => {
  const range = document.createRange();
  range.selectNodeContents(el);
  return range.getBoundingClientRect().left;
});

/**
 * Where a press lands on `selector`, by the page's own hit testing from its middle out, across and down: its box with
 * the touch area a pseudo-element adds (the tabs' and 되돌리기's ::after reach 48px tall).
 */
const pressArea = (page: Page, selector: string) => page.locator(selector).first().evaluate((el) => {
  const r = el.getBoundingClientRect();
  const hits = (x: number, y: number) => {
    const at = document.elementFromPoint(x, y);
    return at !== null && (at === el || el.contains(at));
  };
  const [cx, cy] = [r.left + r.width / 2, r.top + r.height / 2];
  let [top, bottom, left, right] = [cy, cy, cx, cx];
  while (hits(cx, top - 1)) top -= 1;
  while (hits(cx, bottom + 1)) bottom += 1;
  while (hits(left - 1, cy)) left -= 1;
  while (hits(right + 1, cy)) right += 1;
  return { width: right - left + 1, height: bottom - top + 1 };
});

/** The box a press is meant to land in: the element's own, grown by its ::after where that reaches past it (v52). */
const touchBox = (page: Page, selector: string) => page.locator(selector).first().evaluate((el) => {
  const r = el.getBoundingClientRect();
  const a = getComputedStyle(el, '::after');
  const past = (v: string) => (a.content === 'none' || a.position !== 'absolute' ? 0 : Math.max(0, -(parseFloat(v) || 0)));
  return { left: r.left - past(a.left), right: r.right + past(a.right), top: r.top - past(a.top), bottom: r.bottom + past(a.bottom) };
});

/**
 * One rule for a card's tab row with an action at its right end (v51's 기록 card row with 되돌리기, v52's 스코어카드 |
 * 분석 row with 라운드 마치기): the first tab's word on the left content edge, the action on the right one and on the
 * tabs' midline, each within 1px, and the action's press box off every tab's.
 */
async function expectTabRow(page: Page, row: { tabs: string; first: string; action: string; edge: { left: number; right: number } }, what: string) {
  const tabs = await spansOf(page, row.tabs);
  const box = await spanOf(page, row.action);
  within1px(midY(box), midY(tabs[0]), `${what}: on the tabs' midline`);
  within1px(endOf(box), row.edge.right, `${what}: on the right content edge`);
  within1px(await wordLeft(page, row.first), row.edge.left, `${what}: the first word on the left content edge`);
  const go = await touchBox(page, row.action);
  for (let i = 0; i < tabs.length; i++) {
    const t = await touchBox(page, `${row.tabs} >> nth=${i}`);
    const over = Math.min(go.right, t.right) - Math.max(go.left, t.left);
    const down = Math.min(go.bottom, t.bottom) - Math.max(go.top, t.top);
    expect(over > 0.5 && down > 0.5 ? `${Math.round(over)}×${Math.round(down)}` : 'clear', `${what}: its press box on tab ${i + 1}'s`).toBe('clear');
  }
}

/**
 * v51 (the user's call): 되돌리기 at the right end of the card's tab row, the tabs as wide as their words at its left.
 * The first word and the button stand on the card's content edges, on the tabs' midline; a press lands on it over 44×44
 * or more whatever its pill shows (48px tall, as on the tabs), it lies on no tab, and nothing moves as it comes and
 * goes, in 기본 and 상세, also on a short screen (553: the tab row slimmer).
 */
for (const [width, height] of [[360, 740], [375, 667], [390, 844], [375, 553]] as const) {
  for (const big of [false, true]) {
    test(`되돌리기 stands at the tab row's right end on a ${width}×${height} phone${big ? ' in 큰 글씨' : ''}, nothing moving as it comes and goes (v51)`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      if (big) await bigText(page);
      const go = page.locator('#undo');
      for (const [mode, key] of [['기본', 'putts'], ['상세', 'ob']] as const) {
        await modeTab(page, mode).click();
        if (await page.locator('#split-tip').isVisible()) await page.locator('#split-tip').click();
        await settled(page);
        await expect(go).toBeHidden();
        const tabsAt = await spansOf(page, '.sheet .mode');
        const clubsAt = await spanOf(page, '#clubs');
        await page.getByRole('button', { name: `${LABEL[key]} 하나 더하기` }).click();
        await expect(go).toBeVisible();
        await settled(page);
        const box = await spanOf(page, '#undo');
        const tabs = await spansOf(page, '.sheet .mode');
        const edge = await contentOf(page, '#sheet');
        tabs.forEach((t, i) => {
          within1px(t.x, tabsAt[i].x, `${mode}: tab ${i + 1} stays`);
          within1px(t.y, tabsAt[i].y, `${mode}: tab ${i + 1} stays at its height`);
          within1px(t.width, tabsAt[i].width, `${mode}: tab ${i + 1} keeps its width`);
        });
        within1px((await spanOf(page, '#clubs')).y, clubsAt.y, `${mode}: the capsules stay`);
        const area = await pressArea(page, '#undo');
        expect(area.width, `${mode}: wide enough to press`).toBeGreaterThanOrEqual(44);
        expect(area.height, `${mode}: tall enough to press`).toBeGreaterThanOrEqual(44);
        // v52: one rule for this row and 스코어카드 | 분석's (the midline, both content edges, a press box off the tabs).
        await expectTabRow(page, { tabs: '.sheet .mode', first: '.sheet .mode[data-mode="basic"]', action: '#undo', edge }, mode);
        expect(box.x, `${mode}: clear of 음성`).toBeGreaterThanOrEqual(endOf(tabs[2]) - 0.5);
        // The tab row's own faults: nothing in it on another, spilling out of its box, cut short or off the screen.
        expect(await layoutFaults(page, '.sheet .modes')).toEqual([]);
        await go.click();
        await expect(go).toBeHidden();
        (await spansOf(page, '.sheet .mode')).forEach((t, i) => within1px(t.x, tabsAt[i].x, `${mode}: tab ${i + 1} stays as it goes`));
      }
    });
  }
}

test('a long 되돌리기 fits whole beside the tabs on a 360px phone in 큰 글씨 and 상세: "↶ 2번 홀 퍼터 +1" (v51)', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await open(page);
  await voiceOn(page);
  await bigText(page);
  await modeTab(page, '상세').click();
  if (await page.locator('#split-tip').isVisible()) await page.locator('#split-tip').click();
  await next(page).click();
  await expect(page.locator('#hole-title')).toHaveText('2번 홀');
  // 2번 홀's putt said with the move on: 되돌리기 names that hole and the putt, and takes both back.
  await say(page, '퍼터 다음 홀');
  await expect(page.locator('#hole-title')).toHaveText('3번 홀');
  await expect(page.locator('#entry')).toHaveAttribute('data-mode', 'detail');
  const go = page.locator('#undo');
  await expect(go).toHaveAccessibleName('2번 홀 퍼터 +1 되돌리기');
  await expect(page.locator('#undo-said')).toHaveText('2번 홀 퍼터 +1');
  await expect(page.locator('#undo-said')).toBeVisible();
  await settled(page);
  // Whole: the words not cut, the row not running over, one line with the tabs and lying on none of them.
  expect(await page.locator('#undo-said').evaluate((el) => el.scrollWidth - el.clientWidth), 'words cut').toBeLessThanOrEqual(0);
  expect(await page.locator('.sheet .modes').evaluate((el) => el.scrollWidth - el.clientWidth), 'the row runs over').toBeLessThanOrEqual(0);
  const box = await spanOf(page, '#undo');
  const tabs = await spansOf(page, '.sheet .mode');
  for (const t of tabs) within1px(midY(t), midY(box), 'one line with the tabs');
  expect(box.x, 'clear of 음성').toBeGreaterThanOrEqual(endOf(tabs[2]) - 0.5);
  const area = await pressArea(page, '#undo');
  expect(area.width, 'wide enough to press').toBeGreaterThanOrEqual(44);
  expect(area.height, 'tall enough to press').toBeGreaterThanOrEqual(44);
  expect(await layoutFaults(page)).toEqual([]);
  // Its words stand out from its pill on the card's glass, over whatever the paint is: 4.5:1.
  const [words] = await contrastOf(page, [{ sel: '#undo-said', min: 4.5, unders: await underCard(page) }]);
  expect(Number.isFinite(words.ratio), '되돌리기 words read on something').toBe(true);
  expect(words.ratio, '되돌리기 words').toBeGreaterThanOrEqual(4.5);
  await go.click();
  await expect(page.locator('#hole-title')).toHaveText('2번 홀');
  expect((await stored(page)).holes[1].putts).toBe(0);
});

// Where the row is too narrow for its words (a screen zoomed to 200%, a wider type), 되돌리기 shows the arrow alone,
// never words cut short; on no tab, the tabs where they were, and big enough to press: 44px, or 44 ÷ the zoom where a
// CSS pixel is that much bigger on the glass (v48's measure; at 200% its 32px pill is 64px). bypassCSP: the wider type
// is a style tag.
test.describe('되돌리기 on a screen zoomed to 200% and in a wider type (v51)', () => {
  test.use({ bypassCSP: true });
  const check = async (page: Page, what: string, zoom = 1) => {
    const least = Math.floor(44 / zoom);
    const tabsAt = await spansOf(page, '.sheet .mode');
    await tap(page, 'approach');
    const go = page.locator('#undo');
    await expect(go).toBeVisible();
    await settled(page);
    const box = await spanOf(page, '#undo');
    const area = await pressArea(page, '#undo');
    expect(area.width, `${what}: wide enough to press`).toBeGreaterThanOrEqual(least);
    expect(area.height, `${what}: tall enough to press`).toBeGreaterThanOrEqual(least);
    const tabs = await spansOf(page, '.sheet .mode');
    tabs.forEach((t, i) => within1px(t.x, tabsAt[i].x, `${what}: tab ${i + 1} stays`));
    expect(box.x, `${what}: clear of 음성`).toBeGreaterThanOrEqual(endOf(tabs[2]) - 0.5);
    const said = page.locator('#undo-said');
    if (await said.isVisible()) expect(await said.evaluate((el) => el.scrollWidth - el.clientWidth), `${what}: words cut`).toBeLessThanOrEqual(0);
    else await expect(go).toHaveClass(/\btight\b/);
    await expect(go).toHaveAccessibleName('1번 홀 그린까지 +1 되돌리기');
    expect(await layoutFaults(page)).toEqual([]);
  };
  for (const big of [false, true]) {
    test(`at 195×422${big ? ' in 큰 글씨' : ''}`, async ({ page }) => {
      await page.setViewportSize({ width: 195, height: 422 });
      await open(page);
      if (big) await bigText(page);
      await check(page, big ? '200%, 큰 글씨' : '200%', 2);
    });
  }
  test('at 360×740 in a wider type', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await open(page);
    await page.addStyleTag({ content: WIDER });
    await check(page, 'wider type');
  });
});

/**
 * v51 (the user's call): 상세's penalty counts stood on their stake's corner past the button's edge, and in 큰 글씨 their
 * number stood out of the button. Each count, its outline too, now sits inside its button: OB, 벙커 and 해저드, on the
 * 360, 375 and 390 phones and a short one (375×553, where the penalties are tiles), in 큰 글씨 and not.
 */
for (const [width, height] of [[360, 740], [375, 667], [390, 844], [375, 553]] as const) {
  for (const big of [true, false]) {
    test(`상세's penalty counts stay inside their buttons on a ${width}×${height} phone${big ? ' in 큰 글씨' : ''} (v51)`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      if (big) await bigText(page);
      await modeTab(page, '상세').click();
      if (await page.locator('#split-tip').isVisible()) await page.locator('#split-tip').click();
      for (const key of ['ob', 'bunker', 'hazard']) await page.locator(`#stake-${key}`).click();
      await settled(page);
      for (const key of ['ob', 'bunker', 'hazard']) {
        await expect(page.locator(`#stake-${key} .pen-count`)).toHaveText('1');
        const pen = await spanOf(page, `#stake-${key}`);
        const count = await page.locator(`#stake-${key} .pen-count`).evaluate((el) => {
          const r = el.getBoundingClientRect();
          const o = parseFloat(getComputedStyle(el).outlineWidth) || 0;
          return { l: r.left - o, t: r.top - o, r: r.right + o, b: r.bottom + o };
        });
        expect(count.t, `${key}: its count's top inside the button`).toBeGreaterThanOrEqual(pen.y - 0.5);
        expect(count.l, `${key}: its count's left inside the button`).toBeGreaterThanOrEqual(pen.x - 0.5);
        expect(count.r, `${key}: its count's right inside the button`).toBeLessThanOrEqual(endOf(pen) + 0.5);
        expect(count.b, `${key}: its count's foot inside the button`).toBeLessThanOrEqual(pen.y + pen.height + 0.5);
      }
      expect(await layoutFaults(page, '#pens')).toEqual([]);
    });
  }
}

/**
 * v51 (the user's call): on a short screen 상세's penalties are tiles, and a lit one (a penalty taken: sand) had its name
 * in white on the sand, faint. Every penalty's name reads at 4.5:1 on what is under it (the card on the painted ground,
 * or on the page's own where 상세 paints none), lit or not, and so does each count's number on its sand; nothing in the
 * row lies on another or is cut. On the short phone and the 360, 375 and 390 ones, in 큰 글씨 or not and in 대비 높게 or
 * not.
 */
for (const [width, height] of [[375, 553], [360, 740], [375, 667], [390, 844]] as const) {
  for (const big of [false, true]) {
    for (const more of [false, true]) {
      test(`상세's penalty names and counts read at 4.5:1, lit or not, on a ${width}×${height} phone${big ? ' in 큰 글씨' : ''}${more ? ' in 대비 높게' : ''} (v51)`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        if (more) await page.emulateMedia({ contrast: 'more' });
        await open(page);
        if (big) await bigText(page);
        await modeTab(page, '상세').click();
        if (await page.locator('#split-tip').isVisible()) await page.locator('#split-tip').click();
        await settled(page);
        const keys = ['ob', 'bunker', 'hazard'];
        const names = (unders: string[]) => keys.map((key) => ({ sel: `#stake-${key} .pen-lbl`, min: 4.5, unders }));
        const found = (await contrastOf(page, names(await underCard(page)))).map((r) => ({ ...r, state: 'unlit' }));
        for (const key of keys) await page.locator(`#stake-${key}`).click();
        await settled(page);
        await expect(page.locator('#stake-ob')).toHaveClass(/\bon\b/);
        const unders = await underCard(page);
        found.push(...(await contrastOf(page, names(unders))).map((r) => ({ ...r, state: 'lit' })));
        found.push(...(await contrastOf(page, keys.map((key) => ({ sel: `#stake-${key} .pen-count`, min: 4.5, unders })))).map((r) => ({ ...r, state: 'count' })));
        // Read on something each time: a check with nothing read under it gives no ratio (v52; Infinity before).
        expect(found.filter((r) => !(Number.isFinite(r.ratio) && r.ratio! >= r.min)).map((r) => `${r.state} ${r.sel}: ${r.ratio?.toFixed(2) ?? (r.nothing ? 'nothing read under it' : 'not found')}`)).toEqual([]);
        expect(await layoutFaults(page, '#pens')).toEqual([]);
      });
    }
  }
}

/** Each line a penalty's drawing is read by: the post's outline and the grass or water under it, the bunker's edge. */
const PEN_LINES = { ob: ['.stake-ob', '.ic-grass'], hazard: ['.stake-hazard', '.ic-water'], bunker: ['.ic-sand'] } as const;

/**
 * v52: a lit penalty's drawing reads on its sand as its name does. The card's light ink and lime drew the OB post's
 * outline, its grass and the bunker's edge at about 1.1:1 on the lit sand. Every line of a lit drawing stands 3:1 or
 * more off the sand under it (a graphic's minimum), on a round stake (taller phones) and on a tile (a short one); an
 * unlit drawing keeps the card's paints. On the short phone and the 360, 375 and 390 ones, in 큰 글씨 or not and in
 * 대비 높게 or not.
 */
for (const [width, height] of [[375, 553], [360, 740], [375, 667], [390, 844]] as const) {
  for (const big of [false, true]) {
    for (const more of [false, true]) {
      test(`상세's lit penalty drawings stand 3:1 off their sand, and the unlit ones keep the card's paints, on a ${width}×${height} phone${big ? ' in 큰 글씨' : ''}${more ? ' in 대비 높게' : ''} (v52)`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        if (more) await page.emulateMedia({ contrast: 'more' });
        await open(page);
        if (big) await bigText(page);
        await modeTab(page, '상세').click();
        if (await page.locator('#split-tip').isVisible()) await page.locator('#split-tip').click();
        await settled(page);
        const strokes = () => page.evaluate((lines) => Object.fromEntries(Object.entries(lines).flatMap(([key, parts]) => parts.map((p) => [`${key} ${p}`, getComputedStyle(document.querySelector(`#stake-${key} ${p}`)!).stroke]))), PEN_LINES);
        // The card's own paints, read inside the card (it redefines the ink and the turf).
        const card = await page.evaluate(() => Object.fromEntries(['--ink', '--turf', '--water-on-glass'].map((name) => {
          const probe = document.createElement('i');
          probe.style.color = `var(${name})`;
          document.getElementById('sheet')!.append(probe);
          const colour = getComputedStyle(probe).color;
          probe.remove();
          return [name, colour];
        })));
        expect(await strokes(), 'unlit').toEqual({
          // v54: the hazard post outlined in the glyph's own colour, its water lighter on the glass (--red-ink and --water before).
          'ob .stake-ob': card['--ink'], 'ob .ic-grass': card['--turf'], 'hazard .stake-hazard': card['--ink'], 'hazard .ic-water': card['--water-on-glass'], 'bunker .ic-sand': card['--ink'],
        });
        for (const key of Object.keys(PEN_LINES)) await page.locator(`#stake-${key}`).click();
        await settled(page);
        await expect(page.locator('#stake-bunker')).toHaveClass(/\bon\b/);
        // Each line against the sand under it: the nearest painted ground from the drawing up (the round stake's own
        // disc, or the tile), opaque here; a see-through one is laid over what is under it.
        const lit = await page.evaluate((lines) => {
          const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
          const rgba = (css: string) => {
            cv.clearRect(0, 0, 1, 1);
            cv.fillStyle = 'rgba(0,0,0,0)';
            cv.fillStyle = css;
            cv.fillRect(0, 0, 1, 1);
            const d = cv.getImageData(0, 0, 1, 1).data;
            return [d[0], d[1], d[2], d[3] / 255];
          };
          const over = (top: number[], under: number[]) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3])).concat(1);
          const lum = (c: number[]) => {
            const f = (v: number) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
            return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
          };
          return Object.entries(lines).flatMap(([key, parts]) => parts.map((part) => {
            const line = document.querySelector(`#stake-${key} ${part}`)!;
            const layers: number[][] = [];
            for (let e: Element | null = line.closest('svg')!.parentElement; e; e = e.parentElement) {
              const c = rgba(getComputedStyle(e).backgroundColor);
              if (c[3] === 0) continue;
              layers.push(c);
              if (c[3] === 1) break;
            }
            const ground = layers.reverse().reduce((under, top) => over(top, under), [0, 0, 0, 1]);
            const ink = over(rgba(getComputedStyle(line).stroke), ground);
            const [x, y] = [lum(ink), lum(ground)].sort((p, q) => q - p);
            return { line: `${key} ${part}`, ratio: Math.round(((x + 0.05) / (y + 0.05)) * 100) / 100, opaque: layers[0]?.[3] === 1 };
          }));
        }, PEN_LINES);
        expect(lit.filter((r) => !r.opaque).map((r) => r.line), 'lit on an opaque sand').toEqual([]);
        expect(lit.filter((r) => r.ratio < 3).map((r) => `${r.line}: ${r.ratio.toFixed(2)}`)).toEqual([]);
      });
    }
  }
}

/**
 * v52: a lit penalty wears one sand ring, its own. On a short screen 상세's tile drew its ring and the stake inside it
 * kept the round stake's ring too, a second one inside the first; on a taller phone the round stake's ring is the only
 * one.
 */
for (const [width, height] of [[375, 553], [390, 844]] as const) {
  for (const big of [false, true]) {
    test(`a lit penalty draws one sand ring on a ${width}×${height} phone${big ? ' in 큰 글씨' : ''} (v52)`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      if (big) await bigText(page);
      await modeTab(page, '상세').click();
      if (await page.locator('#split-tip').isVisible()) await page.locator('#split-tip').click();
      for (const key of Object.keys(PEN_LINES)) await page.locator(`#stake-${key}`).click();
      await settled(page);
      const rings = await page.evaluate(() => [...document.querySelectorAll('#pens .pen.on')].map((pen) => ({
        pen: pen.id,
        rings: [pen, pen.querySelector('.pen-icon')!].filter((el) => {
          const s = getComputedStyle(el);
          return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0;
        }).map((el) => el.className),
      })));
      expect(rings.map((r) => r.pen)).toEqual(['stake-ob', 'stake-bunker', 'stake-hazard']);
      for (const r of rings) expect(r.rings, r.pen).toHaveLength(1);
    });
  }
}

test('keeps a hole in progress out of the score until it is putted, and counts a chip-in once the player moves on', async ({ page }) => {
  await open(page);
  await tap(page, 'driver');
  await expect(page.locator('#hole-strokes')).toHaveText('1');
  await expect(page.locator('#hole-name')).toHaveText('진행');
  await expect(page.locator('#bmark')).toHaveAttribute('data-mark', 'none');
  await expect(page.locator('#sum-strokes')).toHaveText('0');
  await tap(page, 'approach', 2);
  await next(page).click();
  await expect(page.locator('#sum-strokes')).toHaveText('3');
  await expect(page.locator('#sum-topar')).toHaveText('−1');
});

test('라운드 마치기 counts a chip-in on the last hole the way 다음 홀 does, in the summary and among past rounds', async ({ page }) => {
  await open(page);
  // Holes 1–17 in 4 with two putts each; on 18 a drive and a chip-in, no putt.
  await seed(page, Object.fromEntries(Array.from({ length: 17 }, (_, i) => [i, { driver: 1, approach: 1, putts: 2 }])), 17);
  await tap(page, 'driver');
  await tap(page, 'approach');
  await expect(page.locator('#hole-name')).toHaveText('진행');
  await expect(next(page)).toHaveAccessibleName('라운드 마치기');
  await next(page).click();
  await expect(page.locator('#check-list li')).toHaveText(['퍼트가 없는 홀 1개18번 홀. 칩인으로 끝났다면 그대로 두세요.']);
  await page.getByRole('button', { name: '그대로 마치기' }).click();
  await expect(page.locator('#summary')).toBeVisible();
  await expect(page.locator('#sum-total')).toHaveText('70');
  await expect(page.locator('#sum-count')).toHaveText('18홀을 모두 기록했어요');
  // Finished: back on 기록 the hole shows its result, until it is recorded on again.
  await page.getByRole('button', { name: '요약 닫기' }).click();
  await expect(page.locator('#hole-name')).not.toHaveText('진행');
  await tap(page, 'approach');
  await expect(page.locator('#hole-name')).toHaveText('진행');
  await next(page).click();
  await page.getByRole('button', { name: '그대로 마치기' }).click();
  await expect(page.locator('#sum-total')).toHaveText('71');
  await page.getByRole('button', { name: '지난 라운드에 보관' }).click();
  await expect(page.locator('#history-list .past-meta')).toHaveText(['18홀, 퍼트 34']);
  // Read back from storage, the kept round still counts hole 18.
  await page.reload();
  await page.getByRole('button', { name: '이 코스로 시작' }).click();
  await expect(page.locator('#picker')).toBeHidden();
  await tab(page, '지난 라운드').click();
  await expect(page.locator('#history-list .past-meta')).toHaveText(['18홀, 퍼트 34']);
});

test('stops counting at 15 and announces taps in one live region', async ({ page }) => {
  await open(page);
  await expect(page.locator('[aria-live]')).toHaveCount(1);
  await tap(page, 'putts');
  await expect(page.locator('#announce')).toHaveText('1번 홀 퍼터 1, 1타');
  await tap(page, 'hazard');
  await expect(page.locator('#announce')).toHaveText('1번 홀 해저드 1, 2타');
  await tap(page, 'approach', 15);
  await expect(count(page, 'approach')).toHaveText('15');
  await expect(page.getByRole('button', { name: '그린까지 하나 더하기' })).toBeDisabled();
  await next(page).click();
  await expect(page.locator('#announce')).toHaveText('2번 홀, Par 4');
});

test('says so on 기록 when the round cannot be saved', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => { throw new DOMException('denied', 'SecurityError'); };
  });
  await open(page);
  await tap(page, 'driver');
  await expect(page.locator('#notice')).toContainText('저장할 수 없어요');
  await expect(page.locator('#hole-strokes')).toHaveText('1');
});

test('opens the course picker first when an older version left an empty round', async ({ page }) => {
  await page.goto('/');
  await page.evaluate((key) => {
    // Versions before "nothing saved until the first edit" saved an untouched round on open.
    const holes = Array.from({ length: 18 }, () => ({ par: 4, driver: 0, approach: 0, putts: 0, ob: 0, mulligan: 0 }));
    localStorage.setItem(key, JSON.stringify({ version: 1, date: '2026-11-19', current: 0, holes }));
  }, STORAGE_KEY);
  await page.reload();
  await expect(page.locator('#picker')).toBeVisible();
  // Nothing was recorded, so there is no round to go back to.
  await expect(page.locator('#picker-cancel')).toBeHidden();
  await page.getByRole('button', { name: '이 코스로 시작' }).click();
  await expect(page.locator('#picker')).toBeHidden();
  await expect(page.locator('#course-name')).toHaveText('에버리스 골프리조트 새별·레이크');
});

test('keeps a round just started from the picker after a reload, before any tap', async ({ page }) => {
  await open(page);
  await page.reload();
  // The round has its course, so it is not an untouched round from an older version.
  await expect(page.locator('#picker')).toBeHidden();
  await expect(page.locator('#hole-title')).toHaveText('1번 홀');
});

test('opens the course picker first for a round from an earlier day, and can go back to it', async ({ page }) => {
  await open(page);
  await page.evaluate(([key, v]) => localStorage.setItem(key, v), [STORAGE_KEY, oldRound({ 0: { driver: 1, approach: 1, putts: 2 } })]);
  await page.reload();
  await expect(page.locator('#picker')).toBeVisible();
  const back = page.locator('#picker-cancel');
  await expect(back).toHaveText('지난 라운드 이어서');

  // Starting a new round from here still asks before the earlier round is replaced.
  page.once('dialog', (dialog) => dialog.dismiss());
  await page.getByRole('button', { name: '이 코스로 시작' }).click();
  await expect(page.locator('#sum-strokes')).toHaveText('4');
  await expect(page.locator('#stale')).toBeVisible();

  await page.reload();
  await back.click();
  await expect(page.locator('#picker')).toBeHidden();
  await expect(page.locator('#stale')).toBeHidden();
  await expect(page.locator('#sum-strokes')).toHaveText('4');
  // Going back counts as continuing: the round is not offered again on the next load.
  await page.reload();
  await expect(page.locator('#picker')).toBeHidden();
  await expect(page.locator('#hole-title')).toHaveText('2번 홀');
});

test('offers to continue or replace a round from an earlier day, and asks before replacing it', async ({ page }) => {
  await open(page);
  await page.evaluate(([key, v]) => localStorage.setItem(key, v), [STORAGE_KEY, oldRound({ 0: { driver: 1, approach: 1, putts: 2 } })]);
  await page.reload();
  // The course picker opens first for an earlier-day round; Esc closes it and the banner stays.
  await page.keyboard.press('Escape');
  await expect(page.locator('#picker')).toBeHidden();
  await expect(page.locator('#stale')).toBeVisible();
  await expect(page.locator('#stale-text')).toContainText('2026년 1월 1일');
  page.once('dialog', (dialog) => dialog.dismiss());
  await page.locator('#stale-new').click();
  await expect(page.locator('#sum-strokes')).toHaveText('4');
  await page.locator('#stale-keep').click();
  await expect(page.locator('#stale')).toBeHidden();
  await page.reload();
  await expect(page.locator('#hole-title')).toHaveText('2번 홀');
  await expect(page.locator('#stale')).toBeHidden();
});

test('keeps a round that crosses midnight without the earlier-day banner', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 10, 19, 23, 40) });
  await open(page);
  await tap(page, 'driver');
  await tap(page, 'putts', 2);
  await next(page).click();
  await page.clock.setSystemTime(new Date(2026, 10, 20, 0, 20));
  await page.reload();
  await expect(page.locator('#stale')).toBeHidden();
  await expect(page.locator('#hole-title')).toHaveText('2번 홀');
  await page.clock.setSystemTime(new Date(2026, 10, 20, 12, 30));
  await page.reload();
  // The course picker opens first for an earlier-day round; Esc closes it and the banner stays.
  await page.keyboard.press('Escape');
  await expect(page.locator('#picker')).toBeHidden();
  await expect(page.locator('#stale')).toBeVisible();
});

test('follows a round saved in another tab, and keeps its own when the other tab removes it', async ({ context }) => {
  const first = await context.newPage();
  const second = await context.newPage();
  await first.goto('/');
  await second.goto('/');
  await first.getByRole('button', { name: '이 코스로 시작' }).click();
  await expect(second.locator('#picker')).toBeHidden();
  await tap(first, 'driver');
  await tap(first, 'putts', 2);
  await expect(second.locator('#hole-strokes')).toHaveText('3');
  await first.evaluate((key) => localStorage.removeItem(key), STORAGE_KEY);
  await expect(second.locator('#notice')).toContainText('다음 입력 때 다시 저장');
  await next(second).click();
  expect((await stored(second)).holes[0]).toMatchObject({ driver: 1, putts: 2 });
  await expect(second.locator('#notice')).toBeHidden();
});

for (const [width, height] of [[375, 553], [375, 667]]) {
  test.describe(`on a ${width}×${height} phone`, () => {
    test.use({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

    test('shows the whole 기록 screen without any scrolling, with clear counts and large targets', async ({ page }) => {
      await open(page);
      const check = async (keys: readonly string[] = KEYS.기본) => {
        // Measure at rest: a tapped count grows for a moment and a new hole's sheet slides in.
        await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));
        expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBeLessThanOrEqual(0);
        expect(await page.locator('#sheet').evaluate((el) => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(1);
        expect(await sideScroll(page)).toBe(0);
        // v39: the tab bar is a floating island, 18px off the bottom edge and 62px tall; every control ends above it.
        const tabs = (await page.locator('#views').boundingBox())!;
        // v39: the island floats 18px over the bottom, 10px on a short screen (under 700px tall) so 상세 fits.
        expect(tabs.y + tabs.height).toBeCloseTo(height - (height < 700 ? 10 : 18), 0);
        // 56px tall, 54 on a short screen (v39), its tabs' targets still 48px or more.
        expect(tabs.height).toBeGreaterThanOrEqual(height < 700 ? 54 : 56);
        // OB and 해저드 are in 상세 only since v39.
        const pens = keys === KEYS.기본 ? [] : ['#stake-ob', '#stake-hazard'];
        for (const selector of ['#prev-hole', '#next-hole', ...pens, ...keys.flatMap((k) => [`.club-${k} .plus`, `.club-${k} .minus`])]) {
          const box = (await page.locator(selector).first().boundingBox())!;
          expect(box.y + box.height, selector).toBeLessThanOrEqual(tabs.y);
          expect(box.height, selector).toBeGreaterThanOrEqual(48);
          expect(box.width, selector).toBeGreaterThanOrEqual(48);
        }
        // The way back to the site sits at the top left since v32, left of the hole switcher, out of the bar.
        const home = (await page.locator('.home-link').boundingBox())!;
        // v39: left of the course name and the round in the top bar (the switcher moved down).
        const head = (await page.locator('#entry .round-head').boundingBox())!;
        expect(Math.min(home.width, home.height)).toBeGreaterThanOrEqual(48);
        expect(home.y + home.height).toBeLessThanOrEqual(tabs.y);
        expect(home.x + home.width).toBeLessThanOrEqual(head.x);
        // The count keeps at least 8px clear of the round + and −.
        for (const key of keys) {
          const [plus, n, minus] = await Promise.all([`.club-${key} .plus span`, `#count-${key}`, `.club-${key} .minus span`].map(async (s) => (await page.locator(s).boundingBox())!));
          expect(n.y - (plus.y + plus.height), key).toBeGreaterThanOrEqual(8);
          expect(minus.y - (n.y + n.height), key).toBeGreaterThanOrEqual(8);
        }
        // The badge rises into the open corner, clear of the hole switcher and the chips.
        const badge = (await page.locator('#badge').boundingBox())!;
        for (const selector of ['.switcher', '#hole-info', '#hole-notes']) {
          const b = await page.locator(selector).boundingBox();
          if (!b) continue;
          const apart = b.x + b.width <= badge.x || badge.x + badge.width <= b.x || b.y + b.height <= badge.y || badge.y + badge.height <= b.y;
          expect(apart, selector).toBe(true);
        }
      };
      await check();
      await next(page).tap();
      await expect(page.locator('#hole-title')).toHaveText('2번 홀');
      await page.locator('.club-driver .plus').tap();
      await check();
      // 상세 fits as well, with every direction a 48px target (v39: Par and HCP are on the low switcher).
      await page.getByRole('button', { name: '상세', exact: true }).tap();
      await expect(page.locator('#nav-par')).toHaveText('4');
      // Four capsules since v28, with the one-time tip over their middle and then without it.
      await check(KEYS.상세);
      await page.locator('#split-tip').tap();
      await expect(page.locator('#split-tip')).toBeHidden();
      await check(KEYS.상세);
      for (const button of await page.locator('#pad button').all()) {
        const box = (await button.boundingBox())!;
        expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(48);
      }
    });

    // v39: the band runs down to the low hole switcher, so on both phones 기본 has the drawn hole (the band is 96px at
    // 375×553); 상세's taller card leaves under 50px (FIT_BAND), and the header's small picture shows the hole there
    // (under 600px tall 상세 hides the chip row, picture and all, as it has since v23, for the pad's room).
    test('keeps the hole\'s shape in view: the drawn band in 기본, a small picture in the header in 상세', async ({ page }) => {
      await open(page);
      await atRest(page);
      const thumb = page.locator('#hole-thumb');
      await expect(thumb).toBeHidden();
      const nav = (await page.locator('#entry .hole-nav').boundingBox())!;
      const green = await shapeBox(page.locator('#course .green'));
      expect(green.y + green.height).toBeLessThanOrEqual(nav.y);
      await page.getByRole('button', { name: '상세', exact: true }).tap();
      await atRest(page);
      await expect(page.locator('#entry')).toHaveClass(/short-band/);
      if (height < 600) {
        await expect(page.locator('#hole-info')).toBeHidden();
        return;
      }
      await expect(thumb).toBeVisible();
      const t = (await thumb.boundingBox())!;
      const sheet = (await page.locator('#sheet').boundingBox())!;
      expect(t.y + t.height).toBeLessThanOrEqual(sheet.y);
      await expect(thumb.locator('.th-green')).toHaveCount(1);
    });

    test('상세 keeps its penalty pills one width on the pad’s lines, and the tabs’ touch areas 48px tall', async ({ page }) => {
      await open(page);
      await page.getByRole('button', { name: '상세', exact: true }).click();
      await atRest(page);
      // v39 (the user: 상세's rows aligned): OB under the pad's far-left button, 벙커 under 페어웨이, 해저드 under its
      // far-right button, 72px wide (v28–v38 stood them on the capsules' columns).
      const centre = (b: { x: number; width: number }) => b.x + b.width / 2;
      const pads = await Promise.all(['far-left', 'fairway', 'far-right'].map(async (d) => (await page.locator(`#pad button[data-tee="${d}"]`).boundingBox())!));
      const three = await Promise.all(['#stake-ob', '#stake-bunker', '#stake-hazard'].map(async (s) => (await page.locator(s).boundingBox())!));
      three.forEach((b, j) => {
        expect(Math.abs(centre(b) - centre(pads[j])), `pill ${j} on the pad's line`).toBeLessThanOrEqual(1);
        expect(b.width, `pill ${j} width`).toBeCloseTo(72, 0);
      });
      // An OB: still the three pills alone (v39: no 빼기 in 상세), each where it stood.
      await tap(page, 'ob');
      await atRest(page);
      await expect(page.locator('#pen-undo')).toBeHidden();
      const pens = await Promise.all(['#stake-ob', '#stake-bunker', '#stake-hazard'].map(async (s) => (await page.locator(s).boundingBox())!));
      pens.forEach((b, j) => expect(Math.abs(centre(b) - centre(pads[j])), `pill ${j} still on the pad's line`).toBeLessThanOrEqual(1));
      const card = (await page.locator('#sheet').boundingBox())!;
      pens.forEach((b, j) => {
        expect(Math.abs(b.width - pens[0].width), `pill ${j} width`).toBeLessThanOrEqual(1);
        expect(Math.abs(b.y - pens[0].y), `pill ${j} on one row`).toBeLessThanOrEqual(1);
        if (j) expect(b.x, `pill ${j} after the one before`).toBeGreaterThanOrEqual(pens[j - 1].x + pens[j - 1].width);
        expect(b.x, `pill ${j} inside the card`).toBeGreaterThanOrEqual(card.x);
        expect(b.x + b.width, `pill ${j} inside the card`).toBeLessThanOrEqual(card.x + card.width);
        expect(Math.min(b.width, b.height), `pill ${j} target`).toBeGreaterThanOrEqual(48);
      });
      expect(Math.abs(centre(pens[0]) - centre(pads[0])), 'OB still on the far-left line').toBeLessThanOrEqual(1);
      // v39's tabs are words over an underline, 34–36px tall under 700px (9ccb9c4, so 상세 fits); what a thumb finds is
      // their 48px touch area, every point of it the tab's own.
      for (const m of ['basic', 'detail', 'voice']) expect(await tabTarget(page, `.sheet .mode[data-mode="${m}"], .sheet #mode-${m}`), m).toBeGreaterThanOrEqual(48);
      // Each capsule splits in half (v20): two buttons of at least 48px that meet at its midline, in both modes.
      for (const mode of ['상세', '기본'] as const) {
        if (mode === '기본') await page.getByRole('button', { name: '기본', exact: true }).click();
        await atRest(page);
        for (const key of KEYS[mode]) {
          const plus = (await page.locator(`.club-${key} .plus`).boundingBox())!;
          const minus = (await page.locator(`.club-${key} .minus`).boundingBox())!;
          expect(Math.min(plus.height, minus.height), `${mode} ${key} halves`).toBeGreaterThanOrEqual(48);
          expect(Math.abs(minus.y - (plus.y + plus.height)), `${mode} ${key} halves meet`).toBeLessThanOrEqual(1);
        }
      }
    });

    test('scrolls the scorecard inside its view, clear of the tab bar', async ({ page }) => {
      await open(page);
      await tab(page, '스코어카드').tap();
      await page.locator('#card-view').evaluate((el) => el.scrollTo(0, el.scrollHeight));
      const tabs = (await page.locator('#views').boundingBox())!;
      const last = (await page.locator('#save-state').boundingBox())!;
      expect(last.y + last.height).toBeLessThanOrEqual(tabs.y);
      expect(await sideScroll(page)).toBe(0);
      await expect(page.locator('.home-link')).toBeVisible();
    });
  });
}

/** Two edges or centres, in CSS px, that should line up: within 1px. */
function expectAligned(actual: number, expected: number, what: string) {
  expect(Math.abs(actual - expected), `${what}: ${actual.toFixed(1)} vs ${expected.toFixed(1)}`).toBeLessThanOrEqual(1);
}
const rect = async (page: Page, selector: string) => (await page.locator(selector).first().boundingBox())!;
const midX = (b: { x: number; width: number }) => b.x + b.width / 2;
const midY = (b: { y: number; height: number }) => b.y + b.height / 2;
const atRest = (page: Page) => page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));
/** How tall a button's touch area is down its centre line: the run of points, 1px apart, where a tap lands on it. */
const tabTarget = (page: Page, selector: string) => page.locator(selector).first().evaluate((el) => {
  const r = el.getBoundingClientRect();
  const x = r.left + r.width / 2;
  const on = (y: number) => el.contains(document.elementFromPoint(x, y));
  let top = r.top + r.height / 2;
  let bottom = top;
  while (on(top - 1)) top -= 1;
  while (on(bottom + 1)) bottom += 1;
  return bottom - top + 1;
});

// v48: also on a 320px phone and at 130% (277×569) and 200% (195×422) zoom. Under 340px the course and the round (and
// the paper screens' titles) take a line of their own under 홈 and the badge, the whole width (it read "에…" at 200%).
for (const [width, height] of [[360, 640], [375, 667], [390, 844], [320, 568], [277, 569], [195, 422]]) {
  test.describe(`lined up on a ${width}×${height} phone`, () => {
    test.use({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    const narrow = width < 340;
    // Zoomed (277 is a 360px phone at 130%, 195 a 390px one at 200%), a CSS pixel is bigger on the glass: 48px there is
    // 48 ÷ the zoom (v48).
    const least = Math.floor(48 / (width === 195 ? 2 : width === 277 ? 1.3 : 1));

    // v39: the hole switcher sits low, between the hole and the card; the top bar holds 홈, the course and the round, and
    // the badge; 기본 has no penalties ("ob 해저드 벙커는 상세에서만"), and 상세's OB · 벙커 · 해저드 stand on the direction
    // pad's far-left, 페어웨이 and far-right buttons (the user: 상세's rows aligned).
    test('기록 sits on one grid: switcher centred, chips on the card edge, badge on the top bar, penalties on the pad', async ({ page }) => {
      await open(page);
      for (const mode of ['기본', '상세'] as const) {
        if (mode === '상세') await page.getByRole('button', { name: '상세', exact: true }).click();
        await atRest(page);
        const sheet = await rect(page, '#sheet');
        const switcher = await rect(page, '#entry .switcher');
        expectAligned(midX(switcher), width / 2, `${mode}: hole switcher centre`);
        expect(switcher.y + switcher.height, `${mode}: switcher above the card`).toBeLessThanOrEqual(sheet.y);
        // No menu button at the top left since v32: 메뉴 is in the bar.
        await expect(page.locator('#entry .top [data-menu]')).toHaveCount(0);
        // The badge sits in the top bar's right slot: 60px, on the inset, on the bar's centre line (홈's and the course's),
        // clear of the card.
        const badge = await rect(page, '#badge');
        const head = await rect(page, '#entry .round-head');
        const home = await rect(page, '.home-link');
        expectAligned(badge.width, 60, `${mode}: badge width`);
        expectAligned(badge.height, 60, `${mode}: badge height`);
        expectAligned(badge.x + badge.width, sheet.x + sheet.width, `${mode}: badge right edge on the inset`);
        if (narrow) {
          // 홈 and the badge on the first line, the course and the round under them, whole (v48).
          expectAligned(midY(badge), midY(home), `${mode}: 홈 and the badge on the first line`);
          expect(head.y, `${mode}: the course under the badge`).toBeGreaterThanOrEqual(badge.y + badge.height - 1);
          expect(await page.locator('#round-name').evaluate((el) => el.scrollWidth - el.clientWidth), `${mode}: the course whole`).toBeLessThanOrEqual(1);
        } else {
          expectAligned(midY(badge), midY(head), `${mode}: badge on the top bar's centre line`);
          expectAligned(midY(home), midY(head), `${mode}: 홈 on the top bar's centre line`);
        }
        expectAligned(midX(head), width / 2, `${mode}: the course and the round centred`);
        expect(badge.y + badge.height, `${mode}: badge clear of the card`).toBeLessThan(sheet.y);
        // 기록 carries no version since v29: it lives under 앱 정보.
        await expect(page.locator('#app-version')).toHaveCount(0);
        for (const m of ['basic', 'detail']) expect(await tabTarget(page, `.sheet .mode[data-mode="${m}"]`), `${mode}: ${m} tab's touch area`).toBeGreaterThanOrEqual(least);
        expect(await tabTarget(page, '#mode-voice'), `${mode}: 음성 tab's touch area`).toBeGreaterThanOrEqual(least);
        // v51 (the user's call): the tabs as wide as their words at the row's left, 기본's word on the card's content edge,
        // in order on one line; the row's right end is 되돌리기's when there is a change to take back.
        const tabs = await Promise.all(['.sheet .mode[data-mode="basic"]', '.sheet .mode[data-mode="detail"]', '#mode-voice'].map((s) => rect(page, s)));
        expectAligned(await wordLeft(page, '.sheet .mode[data-mode="basic"]'), (await contentOf(page, '#sheet')).left, `${mode}: 기본's word on the card's content edge`);
        tabs.slice(1).forEach((t, i) => {
          expectAligned(midY(t), midY(tabs[0]), `${mode}: tab ${i + 2} on the tabs' line`);
          expect(t.x, `${mode}: tab ${i + 2} after tab ${i + 1}`).toBeGreaterThanOrEqual(tabs[i].x + tabs[i].width - 0.5);
        });
        if (mode === '상세') {
          // The direction pad runs from the card's content edge to the other, like the tee line.
          const pad = await page.locator('#pad button').all();
          const [first, last] = [(await pad[0].boundingBox())!, (await pad[pad.length - 1].boundingBox())!];
          const line = await rect(page, '.tee-line');
          expectAligned(first.x, line.x, '상세: pad left edge');
          expectAligned(last.x + last.width, line.x + line.width, '상세: pad right edge');
        }
        const cols = await Promise.all(KEYS[mode].map((k) => rect(page, `.club-${k} .pill`)));
        const [c1, c2] = cols;
        const cLast = cols[cols.length - 1];
        // The capsules run from the card's content edge to the other (its padding in from the card: 16px, less at 200%
        // since v48), one width, one gap.
        const pad = await page.locator('#sheet').evaluate((el) => parseFloat(getComputedStyle(el).paddingLeft));
        expectAligned(c1.x, sheet.x + pad, `${mode}: first capsule on the content edge`);
        expectAligned(cLast.x + cLast.width, sheet.x + sheet.width - pad, `${mode}: last capsule on the content edge`);
        for (const [j, c] of cols.entries()) {
          expectAligned(c.width, c1.width, `${mode}: capsule ${j + 1} width`);
          if (j) expectAligned(c.x - (cols[j - 1].x + cols[j - 1].width), cols[1].x - (c1.x + c1.width), `${mode}: gap before capsule ${j + 1}`);
          // Each name sits over its capsule: in 상세 a chip as wide as it (v28), in 기본 an icon chip centred on it.
          const chip = await rect(page, `#lbl-${KEYS[mode][j]} .lbl-in`);
          expectAligned(midX(chip), midX(c), `${mode}: ${KEYS[mode][j]} name over its capsule`);
          if (mode === '상세') expectAligned(chip.width, c.width, `상세: ${KEYS[mode][j]} name as wide as its capsule`);
        }
        if (mode === '기본') {
          expectAligned(midX(c2), width / 2, '기본: middle stepper');
          // At 200% the chip row steps aside for the capsules (v48), as 상세's does on a short screen.
          await expect(page.locator('#hole-info')).toBeVisible({ visible: width !== 195 });
          if (width !== 195) {
            expectAligned((await rect(page, '#hole-info')).x, sheet.x, '기본: chips left edge');
            const info = await rect(page, '#info-btn');
            expectAligned(info.x + info.width, sheet.x + sheet.width, '기본: 홀 안내 on the right inset');
          }
          await expect(page.locator('#pens')).toBeHidden();
        } else {
          // Four capsules (v28): the gap between 세컨 and 어프로치 on the screen's centre line.
          expectAligned((c2.x + c2.width + cols[2].x) / 2, width / 2, '상세: middle gap on the centre line');
          const line = async (dir: string) => midX(await rect(page, `#pad button[data-tee="${dir}"]`));
          expectAligned(midX(await rect(page, '#stake-ob .pen-icon')), await line('far-left'), '상세: OB under the pad\'s far-left button');
          expectAligned(midX(await rect(page, '#stake-bunker .pen-icon')), await line('fairway'), '상세: 벙커 under 페어웨이');
          expectAligned(midX(await rect(page, '#stake-hazard .pen-icon')), await line('far-right'), '상세: 해저드 under the pad\'s far-right button');
          // An OB brings no 빼기 (v39); OB, 벙커 and 해저드 keep their lines.
          await tap(page, 'ob');
          await atRest(page);
          await expect(page.locator('#pen-undo')).toBeHidden();
          expectAligned(midX(await rect(page, '#stake-ob .pen-icon')), await line('far-left'), '상세: OB stays on the far-left line');
          expectAligned(midX(await rect(page, '#stake-bunker .pen-icon')), await line('fairway'), '상세: 벙커 stays under 페어웨이');
          expectAligned(midX(await rect(page, '#stake-hazard .pen-icon')), await line('far-right'), '상세: 해저드 stays on the far-right line');
          // The 0 … 5+ picker spans the card, its first and last choice on the card's content edge.
          await longPressPen(page, 'hazard');
          const pick = await rect(page, '#numpick');
          expectAligned(pick.x, sheet.x, 'picker left edge');
          expectAligned(pick.x + pick.width, sheet.x + sheet.width, 'picker right edge');
          const choices = page.locator('#np-row button');
          expectAligned((await choices.first().boundingBox())!.x, c1.x, 'picker 0 on the content edge');
          const last = (await choices.last().boundingBox())!;
          expectAligned(last.x + last.width, cLast.x + cLast.width, 'picker 5+ on the content edge');
          await page.keyboard.press('Escape');
        }
      }
    });

    test('the title row, the right-hand action and the card keep their place on every tab', async ({ page }) => {
      await open(page);
      await atRest(page);
      // The row's line is 기록's top bar: 홈, the course and the round, and the badge (v39: the switcher moved down).
      // Under 340px (v48) the titles have a line of their own under it, as the course has on 기록.
      const head = await rect(page, '#entry .round-head');
      const line = midY(head);
      const bar = midY(await rect(page, '#badge'));
      const sheet = await rect(page, '#sheet');
      // On its own line (under 340px) a title starts where the course does; in the bar it sits on the bar's centre line.
      const titled = (title: { y: number; height: number }, what: string) => (narrow ? expectAligned(title.y, head.y, `${what} top`) : expectAligned(midY(title), line, `${what} middle`));
      await showCard(page);
      const edit = await rect(page, '#edit-par');
      expectAligned(edit.x + edit.width, sheet.x + sheet.width, '파 수정 right edge');
      expectAligned(midY(edit), narrow ? bar : line, '파 수정 middle');
      expectAligned(midX(await rect(page, '#card-view .sc-title')), width / 2, '스코어카드 title centre');
      titled(await rect(page, '#card-view .sc-title'), '스코어카드 title');
      const card = await rect(page, '#sc-sheet');
      expectAligned(card.x, sheet.x, 'card left edge');
      expectAligned(card.x + card.width, sheet.x + sheet.width, 'card right edge');
      await tab(page, '지난 라운드').click();
      await expect(page.locator('#hist-view')).toBeVisible();
      expectAligned(midX(await rect(page, '#hist-view .sc-title')), width / 2, '지난 라운드 title centre');
      titled(await rect(page, '#hist-view .sc-title'), '지난 라운드 title');
    });
  });
}

// Linux and Android draw Hangul and digits with other fonts (DejaVu Sans, Noto Sans CJK) than the Mac (SF, Apple SD
// Gothic Neo): wider, with another ascent, descent and cap height. Stand-ins prove the same rules on every machine.
// Wider letters for the widths.
const WIDER = '* { letter-spacing: .1em !important; }';
// For the heights: Verdana and Arial Unicode MS (taller digits, a deeper ascent and descent; Linux, which has neither,
// falls back to its own fonts), spaced wider, with lines a tenth taller wherever a line takes the body's height.
const OTHER_TYPE = "* { font-family: Verdana, 'Arial Unicode MS', sans-serif !important; letter-spacing: .1em !important; } body { line-height: 1.6 !important; }";
for (const [width, height] of [[360, 640], [375, 553]]) {
  test.describe(`with wider type, as on Linux and Android, on a ${width}×${height} phone`, () => {
    // Only to add the widening style: the page's own CSP blocks injected styles.
    test.use({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, bypassCSP: true });

    // v39: the switcher is low, between the hole and the card, the badge alone in the top bar's right slot with the course
    // and the round in its middle.
    test('the hole switcher stays centred under the badge, the top bar clear of it, and 기록 still fits', async ({ page }) => {
      await open(page);
      await page.addStyleTag({ content: WIDER });
      for (const hole of [0, 9]) {
        // A recorded hole, so the bar's middle also says how the round stands (its widest).
        if (hole === 0) await tap(page, 'driver');
        if (hole === 9) await pickHole(page, 9);
        for (const mode of ['기본', '상세'] as const) {
          await page.getByRole('button', { name: mode, exact: true }).click();
          await atRest(page);
          const where = `hole ${hole + 1} ${mode}`;
          const sw = await rect(page, '#entry .switcher');
          const badge = await rect(page, '#badge');
          const head = await rect(page, '#entry .round-head');
          const home = await rect(page, '.home-link');
          expectAligned(midX(sw), width / 2, `${where}: switcher centre`);
          expect(sw.y, `${where}: switcher under the badge`).toBeGreaterThanOrEqual(badge.y + badge.height);
          expect(head.x + head.width, `${where}: the course clear of the badge`).toBeLessThanOrEqual(badge.x - 4);
          expect(head.x, `${where}: the course clear of 홈`).toBeGreaterThanOrEqual(home.x + home.width);
          // The hole number stays whole inside its ring.
          const n = await rect(page, '#hole-n');
          const ring = await rect(page, '#hole-btn');
          expect(n.x, where).toBeGreaterThanOrEqual(ring.x);
          expect(n.x + n.width, where).toBeLessThanOrEqual(ring.x + ring.width);
          const info = page.locator('#hole-info');
          if (await info.isVisible()) {
            const row = await rect(page, '#hole-info');
            expect(row.x + row.width, `${where}: chip row inside the inset`).toBeLessThanOrEqual(width - 16 + 0.5);
          }
          expect(await sideScroll(page), where).toBe(0);
          expect(await page.locator('#sheet').evaluate((el) => el.scrollHeight - el.clientHeight), where).toBeLessThanOrEqual(1);
        }
      }
    });

    test('with wider and other fonts, each club’s name stays whole in its column and the capsule’s halves stay 48px, meeting at the midline (v20)', async ({ page }) => {
      await open(page);
      for (const style of [WIDER, OTHER_TYPE]) {
        const added = await page.addStyleTag({ content: style });
        for (const mode of ['기본', '상세'] as const) {
          await page.getByRole('button', { name: mode, exact: true }).click();
          await atRest(page);
          for (const key of KEYS[mode]) {
            const where = `${style === WIDER ? 'wider' : 'other fonts'} ${mode} ${key}`;
            const name = await rect(page, `#lbl-${key} .lbl-in`);
            const col = await rect(page, `.club-${key}`);
            expect(name.x, where).toBeGreaterThanOrEqual(col.x - 0.5);
            expect(name.x + name.width, where).toBeLessThanOrEqual(col.x + col.width + 0.5);
            // v39: the clubs are icons (the names kept for the screen reader), but for 상세's 세컨 and 어프로치, which both
            // swing the iron and say which by name. v60: 기본's three say their names too (the user's pick).
            if (mode === '기본' || key === 'second' || key === 'short') {
              expect(await page.locator(`#name-${key}`).evaluate((el) => el.scrollWidth - el.clientWidth), `${where}: name whole`).toBeLessThanOrEqual(0);
            } else {
              const icon = await rect(page, `#lbl-${key} .lbl-in > svg`);
              expect(icon.width, `${where}: icon`).toBeGreaterThanOrEqual(20);
              expect(icon.x, `${where}: icon inside its chip`).toBeGreaterThanOrEqual(name.x);
              expect(icon.x + icon.width, `${where}: icon inside its chip`).toBeLessThanOrEqual(name.x + name.width);
            }
            const plus = await rect(page, `.club-${key} .plus`);
            const minus = await rect(page, `.club-${key} .minus`);
            expect(Math.min(plus.height, minus.height), `${where}: halves`).toBeGreaterThanOrEqual(48);
            expect(Math.abs(minus.y - (plus.y + plus.height)), `${where}: halves meet`).toBeLessThanOrEqual(1);
          }
          expect(await sideScroll(page)).toBe(0);
        }
        await added.evaluate((el) => el.remove());
      }
    });

    test('with other fonts, each count keeps 8px clear of + and −, in 큰 글씨 too', async ({ page }) => {
      await open(page);
      for (const big of [false, true]) {
        if (big) {
          await page.evaluate((key) => localStorage.setItem(key, JSON.stringify({ ...JSON.parse(localStorage.getItem(key) ?? '{}'), big: true })), PREFS_KEY);
          await page.reload();
          await expect(page.locator('body')).toHaveClass(/big/);
        }
        await page.addStyleTag({ content: OTHER_TYPE });
        for (const mode of ['기본', '상세'] as const) {
          await page.getByRole('button', { name: mode, exact: true }).click();
          await atRest(page);
          for (const key of KEYS[mode]) {
            const [plus, n, minus] = await Promise.all([`.club-${key} .plus span`, `#count-${key}`, `.club-${key} .minus span`].map((s) => rect(page, s)));
            const where = `${big ? '큰 글씨 ' : ''}${mode} ${key}`;
            expect(n.y - (plus.y + plus.height), where).toBeGreaterThanOrEqual(8);
            expect(minus.y - (n.y + n.height), where).toBeGreaterThanOrEqual(8);
          }
        }
      }
    });

    test('with other fonts, the first course picker keeps its title and 이 코스로 시작 on screen, the list between them', async ({ page }) => {
      await page.goto('/');
      await page.addStyleTag({ content: OTHER_TYPE });
      await expect(page.locator('#picker')).toBeVisible();
      await settled(page);
      // v37: 홈 opens 기록, so the first visit (no round yet) shows none; the title heads the list.
      const home = await rect(page, '#picker-title');
      expect(home.y, 'title').toBeGreaterThanOrEqual(0);
      // The list still shows a row and a half, under the header and above the button.
      const list = await rect(page, '#picker-list');
      expect(list.y).toBeGreaterThanOrEqual(home.y + home.height);
      expect(list.height).toBeGreaterThanOrEqual(96);
      const start = await rect(page, '#picker-start');
      expect(list.y + list.height).toBeLessThanOrEqual(start.y);
      expect(start.y + start.height, '이 코스로 시작').toBeLessThanOrEqual(height);
      // The chosen course's last line still comes into view above the button, which stays where it is.
      await page.locator('#picker-chosen .small').scrollIntoViewIfNeeded();
      const line = await rect(page, '#picker-chosen .small');
      expect(line.y + line.height).toBeLessThanOrEqual(start.y);
      expect(await rect(page, '#picker-start')).toEqual(start);
      expect(await sideScroll(page)).toBe(0);
    });

    test('with other fonts, 지난 라운드 keeps each score on its title’s baseline', async ({ page }) => {
      await open(page);
      await seed(page, SEVEN_HOLES, 5);
      await seedHistory(page, [10, 12, 8]);
      await page.addStyleTag({ content: OTHER_TYPE });
      await tab(page, '지난 라운드').tap();
      await expect(pastItems(page)).toHaveCount(3);
      await settled(page);
      within1px(await baselineOf(page, '#now-score'), await baselineOf(page, '#now-title'), '지금 라운드 score');
      for (const n of [1, 2, 3]) {
        const row = `#history-list li:nth-child(${n})`;
        within1px(await baselineOf(page, `${row} .past-score`), await baselineOf(page, `${row} .past-when`), `row ${n} score`);
      }
    });
  });
}

test('keeps every control within 360px in both views and both modes, with 홈 into the app and the way back to the site in 앱 정보 (v37)', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await open(page);
  await expect(page).toHaveTitle('Fairway Note');
  // 홈 stays in the app (v37: it went to the site): a button, and no link out on the views.
  const home = page.locator('button.home-link');
  await expect(home).toBeVisible();
  await expect(page.locator('.app a[href="../../"]')).toHaveCount(0);
  // The way back to the site (AGENTS.md) is a quiet link in 메뉴 › 앱 정보, whole at 360px.
  await menu(page, '앱 정보');
  const site = page.locator('#mp-about a[href="../../"]');
  await expect(site).toBeVisible();
  await expect(site).toHaveText('carpenta.github.io');
  const sb = (await site.boundingBox())!;
  expect(sb.x + sb.width).toBeLessThanOrEqual(360);
  await page.locator('#menu-close').click();
  await expect(page.locator('#menu')).toBeHidden();
  await tap(page, 'driver');
  await tap(page, 'ob');
  expect(await sideScroll(page)).toBe(0);
  await page.getByRole('button', { name: '상세', exact: true }).click();
  expect(await sideScroll(page)).toBe(0);
  const pad = (await page.locator('#pad').boundingBox())!;
  expect(pad.x).toBeGreaterThanOrEqual(0);
  expect(pad.x + pad.width).toBeLessThanOrEqual(360);
  // The tee line fits too, with the 미스샷 chip at its longest.
  await page.locator('#tee-miss').click();
  await page.locator('#tee-miss').click();
  await expect(page.locator('#tee-miss')).toHaveText('뒤땅/토핑');
  expect(await page.locator('#sheet').evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
  const line = (await page.locator('.tee-line').boundingBox())!;
  const chips = (await page.locator('.tee-chips').boundingBox())!;
  const said = (await page.locator('.tee-t').boundingBox())!;
  expect(chips.x + chips.width).toBeLessThanOrEqual(line.x + line.width + 0.5);
  expect(said.x + said.width).toBeLessThanOrEqual(chips.x);
  await showCard(page);
  await expect(home).toBeVisible();
  expect(await sideScroll(page)).toBe(0);
});

/**
 * A check of one text against what is under it: `min` 4.5, or 3 for big numbers; `unders` when it sits on the drawn course;
 * `also`, layers that are not its ancestors but lie under it (a capsule's half under its count, v21), painted above them.
 */
type Contrast = { sel: string; min: number; unders?: string[]; also?: string[] };
/**
 * In the page: WCAG contrast of each text on what is really under it (v19). Colours are normalised by a one-pixel
 * canvas (any CSS colour, palette mixes too) and translucent layers are painted from the outside in. With `unders`
 * (colours or palette tokens) the text sits on the drawn course: the page's own ground is left out and the worst of
 * those colours counts. 'paint' that reads nothing under the text (v52) gives no ratio (`nothing`), a failure.
 */
function contrastIn(checks: Contrast[]) {
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
  const rgba = (css: string) => {
    cv.clearRect(0, 0, 1, 1);
    cv.fillStyle = 'rgba(0,0,0,0)';
    cv.fillStyle = css;
    cv.fillRect(0, 0, 1, 1);
    const d = cv.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2], d[3] / 255];
  };
  const tokenColour = (name: string) => {
    const probe = document.createElement('i');
    probe.style.color = `var(${name})`;
    document.body.append(probe);
    const colour = getComputedStyle(probe).color;
    probe.remove();
    return colour;
  };
  const over = (top: number[], under: number[]) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3])).concat(1);
  const lum = (c: number[]) => {
    const f = (v: number) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
    return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
  };
  const ratio = (a: number[], b: number[]) => {
    const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  };
  /**
   * v39 ('paint' in `unders`): the painted course really behind a text, the lightest and darkest of it on the canvas under
   * the text's box (the spec: measure white type over the brightest part of the picture). Under glass that blurs what is
   * behind it (backdrop-filter: blur(r)), what shows is the paint averaged over about 2r, so it is read that way there.
   */
  const paintUnder = (el: Element): number[][] => {
    const canvas = document.getElementById('course-paint') as HTMLCanvasElement | null;
    if (!canvas || canvas.hidden || !canvas.width) return [];
    let blur = 0;
    for (let e: Element | null = el; e && !blur; e = e.parentElement) {
      const s = getComputedStyle(e);
      blur = Number(/blur\(([\d.]+)px\)/.exec(s.backdropFilter || s.getPropertyValue('-webkit-backdrop-filter'))?.[1] ?? 0);
    }
    const ctx = canvas.getContext('2d')!;
    const c = canvas.getBoundingClientRect();
    const k = canvas.width / c.width;
    // The text's own line box where it has text (a button's box can reach far past its word), else the element's.
    const range = document.createRange();
    range.selectNodeContents(el);
    const t = range.getBoundingClientRect();
    const r = t.width && t.height && el.textContent!.trim() ? t : el.getBoundingClientRect();
    const x0 = Math.max(0, Math.floor((r.left - blur - c.left) * k));
    const y0 = Math.max(0, Math.floor((r.top - blur - c.top) * k));
    const w = Math.min(canvas.width - x0, Math.ceil((r.width + 2 * blur) * k));
    const h = Math.min(canvas.height - y0, Math.ceil((r.height + 2 * blur) * k));
    if (w <= 0 || h <= 0) return [];
    const d = ctx.getImageData(x0, y0, w, h).data;
    const win = Math.max(1, Math.round(2 * blur * k));
    const step = Math.max(1, Math.round(win / 4));
    let [light, dark] = [[0, 0, 0, 1], [255, 255, 255, 1]];
    // Each window's mean (a single pixel where nothing blurs), over the text's box only.
    const [inX, inY] = [Math.round(blur * k), Math.round(blur * k)];
    for (let y = blur ? 0 : inY; y + win <= h || y === 0; y += step) {
      for (let x = blur ? 0 : inX; x + win <= w || x === 0; x += step) {
        const sum = [0, 0, 0];
        let n = 0;
        for (let yy = y; yy < Math.min(h, y + win); yy += blur ? 2 : 1) {
          for (let xx = x; xx < Math.min(w, x + win); xx += blur ? 2 : 1) {
            const i = (yy * w + xx) * 4;
            sum[0] += d[i]; sum[1] += d[i + 1]; sum[2] += d[i + 2]; n++;
          }
        }
        const px = [sum[0] / n, sum[1] / n, sum[2] / n, 1];
        if (lum(px) > lum(light)) light = px;
        if (lum(px) < lum(dark)) dark = px;
        if (x + win >= w) break;
      }
      if (y + win >= h) break;
    }
    return [light, dark];
  };
  return checks.map(({ sel, min, unders, also }) => {
    const el = document.querySelector(sel);
    if (!el) return { sel, min, size: 0, ratio: null as number | null, nothing: false };
    const size = parseFloat(getComputedStyle(el).fontSize);
    // v52: 'paint' that reads nothing under the text (no ground painted there, or the text off the screen) is a failure,
    // `nothing`: it came back Infinity and passed on nothing (v39–v51).
    const painted = unders?.includes('paint') ? paintUnder(el) : [];
    if (unders?.includes('paint') && !painted.length) return { sel, min, size, ratio: null, nothing: true };
    // Each layer is its colours to try: the background colour, or (v39's deep glass) each stop of a gradient over it,
    // so the worst place on the gradient counts.
    const layers: number[][][] = [];
    for (let e: Element | null = el; e && !(unders && (e === document.body || e === document.documentElement)); e = e.parentElement) {
      const s = getComputedStyle(e);
      const c = rgba(s.backgroundColor);
      if (c[3] > 0) layers.push([c]);
      const stops = s.backgroundImage.includes('gradient(') ? (s.backgroundImage.match(/rgba?\([^)]*\)/g) ?? []).map(rgba) : [];
      if (stops.length) layers.push(stops);
    }
    const bases = unders ? unders.flatMap((u) => (u === 'paint' ? painted : [rgba(u.startsWith('--') ? tokenColour(u) : u)])) : [[255, 255, 255, 1]];
    const grounds = (under: number[][], rest: number[][][]): number[][] => rest.length
      ? grounds(rest[0].flatMap((layer) => under.map((bg) => over(layer, bg))), rest.slice(1))
      : under;
    let worst = Infinity;
    for (const base of bases) {
      for (let bg of grounds([base], layers.slice().reverse())) {
        // A layer may be a pseudo-element ('.m::before', v39's glass square under a 트리플+ digit).
        for (const layer of also ?? []) {
          const [own, pseudo] = layer.split('::');
          bg = over(rgba(getComputedStyle(document.querySelector(own)!, pseudo ? `::${pseudo}` : null).backgroundColor), bg);
        }
        worst = Math.min(worst, ratio(over(rgba(getComputedStyle(el).color), bg), bg));
      }
    }
    return { sel, min, size, ratio: worst, nothing: false };
  });
}
const contrastOf = (page: Page, checks: Contrast[]) => page.evaluate(contrastIn, checks);
/**
 * The paints drawn behind an element (v33): at points over its box, the first shape of the drawing under it, by its fill
 * (its stroke where it has none). A shore's dark line counts as the water it edges, the worse of the two.
 */
const drawnUnder = (page: Page, sel: string) => page.evaluate((s) => {
  const r = document.querySelector(s)!.getBoundingClientRect();
  const paints = new Set<string>();
  for (let i = 0; i <= 12; i++) {
    for (let j = 0; j <= 4; j++) {
      const shape = document.elementsFromPoint(r.left + 0.5 + ((r.width - 1) * i) / 12, r.top + 0.5 + ((r.height - 1) * j) / 4)
        .find((el) => el.closest('#course') !== null && el.id !== 'course');
      if (!shape) continue;
      const st = getComputedStyle(shape);
      paints.add(st.fill !== 'none' ? st.fill : st.stroke);
    }
  }
  return [...paints];
}, sel);
/** The © OpenStreetMap credit (v33: gray text on the drawing) at least 4.5:1 and 13px against everything drawn behind it. */
async function expectCreditLegible(page: Page, where: string) {
  const unders = await drawnUnder(page, '#osm-credit');
  expect(unders.length, `${where}: something drawn behind the credit`).toBeGreaterThan(0);
  const [legible] = await contrastOf(page, [{ sel: '#osm-credit', min: 4.5, unders }]);
  expect(legible.size, `${where}: credit size`).toBeGreaterThanOrEqual(13);
  expect(legible.ratio!, `${where}: credit on ${unders.join(' | ')}`).toBeGreaterThanOrEqual(4.5);
}
/**
 * What a chip, a label or the glass card (v20) can sit on over the drawn course: its darkest edge to the sunlit fairway, and
 * the sand and water a hole note names, up to sunlit sand (v22). Palette tokens.
 */
const OVER_ART = ['--deep', '--rough', '--art-cut', '--fairway', '--putting', '--water', '--sand'];
/**
 * What lies under 기록's card, for `unders` (v51): the painted ground where 기록 paints one, else the page's own ground
 * (--rough), since 기록's drawing ends at the sheet's top (v31). 상세 on a 375×667, 360×740 or shorter phone has no band,
 * so 기록 paints no ground there (v39) and 'paint' read nothing: a check came back Infinity and passed on nothing. Waits
 * for the paint to come or go first.
 */
async function underCard(page: Page): Promise<string[]> {
  await page.waitForFunction(() => {
    const canvas = document.getElementById('course-paint') as HTMLCanvasElement;
    return !canvas.dataset.key || !canvas.hidden;
  });
  return (await page.locator('#course-paint').isVisible()) ? ['paint'] : ['--rough'];
}

test('labels are large and dark enough to read in sunlight, and a disabled minus is not just faded', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await open(page);
  await tap(page, 'driver');
  await tap(page, 'putts');
  await settled(page);
  // v39: the card and the switcher are glass over the painted course, so what is under them is read from the paint
  // itself (its lightest and darkest pixels under each text); the chips over the band keep the drawn course's tokens.
  // Par and HCP are said by the low switcher (#hole-par is for the screen reader now); 기본's clubs by name since v60,
  // and 상세's 세컨, 어프로치 and the penalties' names, as text.
  const checks = await contrastOf(page, [
    ...['#hole-name', '.tab-label', '.home-link'].map((sel) => ({ sel, min: 4.5 })),
    ...['.mode', '#mode-voice', '.nav-stat span', '#nav-par', '#prog-n'].map((sel) => ({ sel, min: 4.5, unders: ['paint'] })),
    { sel: '#info-btn', min: 4.5, unders: OVER_ART },
  ]);
  // v60: 기본's clubs say their names (the user's pick): text now, 4.5:1.
  checks.push(...await contrastOf(page, KEYS.기본.map((k) => ({ sel: `#name-${k}`, min: 4.5, unders: ['paint'] }))));
  await modeTab(page, '상세').click();
  await settled(page);
  // v52: 상세 paints no ground on this phone (v39), so its words are read on the page's own, where 'paint' read nothing.
  const card = await underCard(page);
  checks.push(...await contrastOf(page, ['#name-second', '#name-short', '#stake-ob .pen-lbl', '.tee-t'].map((sel) => ({ sel, min: 4.5, unders: card }))));
  await modeTab(page, '기본').click();
  await showCard(page);
  checks.push(...await contrastOf(page, ['.sh-stats dt', '.ct-lbl .c-par', '.ct-col .c-par', '.nt-h small'].map((sel) => ({ sel, min: 4.5, unders: ['paint'] }))));   // v39: deep glass over the painted course
  // v52: the par's source at the tables' foot and 분석's figures, each read where it shows (off the screen, or in the
  // other pane, they read nothing and passed).
  await page.locator('#par-source').scrollIntoViewIfNeeded();
  await settled(page);
  checks.push(...await contrastOf(page, [{ sel: '#par-source', min: 4.5, unders: ['paint'] }]));
  await page.getByRole('radio', { name: '분석', exact: true }).click();
  await settled(page);
  checks.push(...await contrastOf(page, [{ sel: '.metrics dt', min: 4.5, unders: ['paint'] }]));
  await page.getByRole('radio', { name: '스코어카드', exact: true }).click();
  for (const { sel, size, ratio, nothing } of checks) {
    expect(ratio, `${sel}: ${nothing ? 'nothing read under it' : 'not found'}`).not.toBeNull();
    expect(size, sel).toBeGreaterThanOrEqual(13);
    expect(ratio, sel).toBeGreaterThanOrEqual(4.5);
  }
  await showEntry(page);
  const look = (selector: string) => page.locator(selector).evaluate((el) => ({ color: getComputedStyle(el).color, background: getComputedStyle(el).backgroundColor, opacity: getComputedStyle(el).opacity }));
  const on = await look('.club-driver .minus span');
  const off = await look('.club-approach .minus span');
  // Since v34 the glyph has no disc of its own: a disabled − shows in its half's tone and its glyph's colour.
  expect(await page.locator('.club-driver .minus').evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe(await page.locator('.club-approach .minus').evaluate((el) => getComputedStyle(el).backgroundColor));
  expect(on.color).not.toBe(off.color);
  expect(off.opacity).toBe('1');
});

for (const [width, height] of [[390, 844], [375, 553]]) {
  test.describe(`in sunlight on a ${width}×${height} phone (v19 palette)`, () => {
    test.use({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

    test('every key text stands out from what is under it: 4.5:1, and 3:1 for the big numbers', async ({ page }) => {
      const found: { where: string; sel: string; min: number; ratio: number | null }[] = [];
      const check = async (where: string, checks: Contrast[]) => { for (const r of await contrastOf(page, checks)) found.push({ where, ...r }); };
      const PICKER = ['--rough'];
      await page.goto('/');
      await expect(page.locator('#picker')).toBeVisible();
      await settled(page);
      await check('코스 선택', [
        { sel: '#picker-title', min: 3, unders: PICKER }, { sel: '.picker-home', min: 4.5, unders: PICKER },
        { sel: ".picker .chip[aria-pressed='false']", min: 4.5, unders: PICKER }, { sel: ".picker .chip[aria-pressed='true']", min: 4.5, unders: PICKER },
        { sel: '.picker-list .course b', min: 4.5 }, { sel: '.picker-list .course span', min: 4.5 }, { sel: '#picker-label', min: 4.5 },
        { sel: '.nine-label', min: 4.5 }, { sel: ".nine-pick button[aria-checked='false']", min: 4.5 }, { sel: ".nine-pick button[aria-checked='true']", min: 4.5 },
        { sel: '#picker-start', min: 4.5 },
      ]);
      await page.getByRole('button', { name: '이 코스로 시작' }).tap();
      await settled(page);
      // v39: the card, the switcher and the scorecard's panels are glass over the painted course, so what is under them
      // is read from the paint itself ('paint': its lightest and darkest, blurred as the glass blurs it); the chips over
      // the band keep the drawn course's tokens; the top bar's words stand on the paint with no glass at all.
      const P = ['paint'];
      await check('기록, 0타', [{ sel: '#count-driver', min: 3, unders: P, also: ['.club-driver .minus'] }]);
      // Four holes played (a birdie, a double and two pars) and hole 5 at par: the par badge, counts and chips over the course.
      await seed(page, { 0: { driver: 1, approach: 1, putts: 2 }, 1: { driver: 1, approach: 3, putts: 2 }, 2: { driver: 1, approach: 2, putts: 2 }, 3: { driver: 1, putts: 1 }, 4: { driver: 1, approach: 2, putts: 1 } }, 4);
      await settled(page);
      await atRest(page);
      // Par and HCP are said by the low switcher (#hole-par is for the screen reader); 다음 홀 is gone, › moves on, an
      // icon read as a graphic (3:1); 기본's clubs by name since v60 (4.5:1).
      await check('기록 기본', [
        { sel: '#count-driver', min: 3, unders: P, also: ['.club-driver .minus'] }, { sel: '#name-driver', min: 4.5, unders: P },
        { sel: ".mode[aria-pressed='false']", min: 4.5, unders: P }, { sel: ".mode[aria-pressed='true']", min: 4.5, unders: P }, { sel: '#mode-voice', min: 4.5, unders: P },
        { sel: '#next-hole svg', min: 3, unders: P }, { sel: '#prev-hole svg', min: 3, unders: P },
        { sel: '#tab-card .tab-label', min: 4.5, unders: P }, { sel: '#tab-entry .tab-label', min: 4.5, unders: P }, { sel: '.home-link', min: 4.5, unders: P },
        { sel: '#nav-par', min: 4.5, unders: P }, { sel: '.nav-stat span', min: 4.5, unders: P }, { sel: '#info-btn', min: 4.5, unders: OVER_ART },
        { sel: '#dist-btn', min: 4.5, unders: OVER_ART }, { sel: '#prog-n', min: 4.5, unders: P }, { sel: '#round-name', min: 4.5, unders: P },
        { sel: '#hole-n', min: 3, unders: P }, { sel: '.hole-u', min: 4.5, unders: P }, { sel: '#hole-name', min: 4.5, unders: P }, { sel: '#hole-strokes', min: 3, unders: P },
      ]);
      await page.getByRole('button', { name: '상세', exact: true }).tap();
      await page.getByRole('button', { name: '페어웨이' }).tap();
      await atRest(page);
      // v52: where 상세 paints no ground (the short phone, v39), its words are read on the page's own: 'paint' read
      // nothing there and passed.
      const card = await underCard(page);
      await check('기록 상세', ['.tee-t', '.tee-t .val', '.tchip', ".dir[aria-pressed='true']", '.pen-lbl', '#name-second', '#name-short'].map((sel) => ({ sel, min: 4.5, unders: card })));
      await page.getByRole('button', { name: '기본', exact: true }).tap();
      await tab(page, '스코어카드').tap();
      await settled(page);
      await check('스코어카드', [
        { sel: '.sh-stats dt', min: 4.5, unders: P }, { sel: '.ct-lbl .c-par', min: 4.5, unders: P }, { sel: '.ct-col .c-par', min: 4.5, unders: P }, { sel: '.nt-h small', min: 4.5, unders: P },
        { sel: ".m[data-tone='under'] b", min: 3, unders: P }, { sel: ".m[data-tone='par'] b", min: 3, unders: P }, { sel: '#sh-ring b', min: 3, unders: P },
        { sel: '#scorecard .ct-col.cur .c-hole', min: 4.5, unders: P },
        // 스코어카드 | 분석 (v39): underline tabs, the chosen one white, the other soft white.
        { sel: "#sc-switch [aria-checked='true']", min: 4.5, unders: P }, { sel: "#sc-switch [aria-checked='false']", min: 4.5, unders: P },
      ]);
      // v52: the line under the tables is below the fold, read where it shows (off the screen it read nothing and passed).
      await page.locator('#par-source').scrollIntoViewIfNeeded();
      await settled(page);
      await check('스코어카드', [{ sel: '#par-source', min: 4.5, unders: P }]);
      await page.locator('#finish-round').tap();
      await page.getByRole('button', { name: '그대로 마치기' }).tap();
      await expect(page.locator('#sum-card')).toHaveAttribute('data-state', 'ready');
      await check('요약', [{ sel: '.sum-actions .primary', min: 4.5 }, { sel: '.sum-ring b', min: 3 }, { sel: '.sum-stats dt', min: 4.5 }]);
      // Every shortfall at once, each with its ratio.
      expect(found.filter((r) => r.ratio === null || r.ratio < r.min).map((r) => `${r.where} ${r.sel}: ${r.ratio?.toFixed(2) ?? (r.nothing ? 'nothing read under it' : 'not found')} < ${r.min}`)).toEqual([]);
    });
  });
}

/**
 * The coloured shadows on an element that blur, a glow, as their CSS; a dark drop shadow is not one. Colours go through
 * a one-pixel canvas, as contrastIn reads them, so palette mixes count too.
 */
const glowsOf = (page: Page, sel: string) => page.locator(sel).first().evaluate((el) => {
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
  const rgba = (css: string) => {
    cv.clearRect(0, 0, 1, 1);
    cv.fillStyle = 'rgba(0,0,0,0)';
    cv.fillStyle = css;
    cv.fillRect(0, 0, 1, 1);
    return [...cv.getImageData(0, 0, 1, 1).data];
  };
  const shadow = getComputedStyle(el).boxShadow;
  if (shadow === 'none') return [];
  return shadow.split(/,(?![^(]*\))/).map((s) => s.trim()).filter((s) => {
    const colour = /(?:rgba?|color|hsla?|oklch|oklab|lab|lch)\([^)]*\)|#[\da-f]{3,8}\b/i.exec(s)?.[0] ?? 'transparent';
    const blur = (s.replace(colour, '').match(/-?[\d.]+px/g) ?? []).map(parseFloat)[2] ?? 0;
    const [r, g, b, a] = rgba(colour);
    return blur > 0 && a > 0 && Math.max(r, g, b) > 60;
  });
});

/**
 * Each element's backdrop blur ('none' when it blurs nothing behind it) and its least opaque background colour (each stop
 * of a gradient), 0 … 1, to two places.
 */
const glassOf = (page: Page, selectors: string[]) => page.evaluate((list) => {
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
  const alpha = (css: string) => {
    cv.clearRect(0, 0, 1, 1);
    cv.fillStyle = 'rgba(0,0,0,0)';
    cv.fillStyle = css;
    cv.fillRect(0, 0, 1, 1);
    return cv.getImageData(0, 0, 1, 1).data[3] / 255;
  };
  return list.map((sel) => {
    const s = getComputedStyle(document.querySelector(sel)!);
    const stops = s.backgroundImage.includes('gradient(') ? (s.backgroundImage.match(/(?:rgba?|color)\([^)]*\)/g) ?? []) : [s.backgroundColor];
    return { sel, blur: s.backdropFilter || s.getPropertyValue('-webkit-backdrop-filter') || 'none', alpha: Math.round(Math.min(...stops.map(alpha)) * 100) / 100 };
  });
}, selectors);

// v51, 대비 높게 (the user's call: opaque glass and no glow, nothing else): a phone set to more contrast (prefers-contrast:
// more) gets it without asking. The glass hides what is behind it instead of blurring it, the hole ring's lime glow goes
// out, and every key text still stands out from what is under it, as in sunlight above.
test.describe('when the phone asks for more contrast (v51)', () => {
  test.use({ contrast: 'more', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

  test('every glass is opaque with nothing blurred behind it, and 메뉴 › 대비 높게 shows on', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#picker')).toBeVisible();
    const picker = ['.picker-list', '.picker-foot'];
    expect(await glassOf(page, picker)).toEqual(picker.map((sel) => ({ sel, blur: 'none', alpha: 1 })));
    await page.getByRole('button', { name: '이 코스로 시작' }).click();
    await expect(page.locator('#picker')).toBeHidden();
    await tap(page, 'putts');
    const glass = ['#sheet', '.nav-pill', '#prev-hole', '#next-hole', '#badge', '#hole-info .meta', '#info-btn', '.tabbar'];
    expect(await glassOf(page, glass)).toEqual(glass.map((sel) => ({ sel, blur: 'none', alpha: 1 })));
    await menu(page);
    await expect(page.locator('#mi-contrast')).toHaveAttribute('aria-checked', 'true');
  });

  test('the hole ring has no glow, and every key text reads at 4.5:1, 3:1 for the big numbers', async ({ page }) => {
    const found: { where: string; sel: string; min: number; ratio: number | null }[] = [];
    const check = async (where: string, checks: Contrast[]) => { for (const r of await contrastOf(page, checks)) found.push({ where, ...r }); };
    await open(page);
    await seed(page, { 0: { driver: 1, approach: 1, putts: 2 }, 1: { driver: 1, approach: 3, putts: 2 }, 2: { driver: 1, approach: 2, putts: 2 }, 3: { driver: 1, putts: 1 }, 4: { driver: 1, approach: 2, putts: 1 } }, 4);
    await settled(page);
    await atRest(page);
    expect(await glowsOf(page, '#hole-btn'), 'the hole ring').toEqual([]);
    // On the paint once it is there: before it, 'paint' reads nothing and a check passed on nothing.
    await expect(page.locator('#course-paint')).toBeVisible();
    const P = ['paint'];
    // 되돌리기's words on its pill too (v51).
    await tap(page, 'putts');
    await settled(page);
    await check('기록 기본', [{ sel: '#undo-said', min: 4.5, unders: P }]);
    await check('기록 기본', [
      { sel: '#count-driver', min: 3, unders: P, also: ['.club-driver .minus'] }, { sel: '#name-driver', min: 4.5, unders: P },
      { sel: ".mode[aria-pressed='false']", min: 4.5, unders: P }, { sel: ".mode[aria-pressed='true']", min: 4.5, unders: P }, { sel: '#mode-voice', min: 4.5, unders: P },
      { sel: '#next-hole svg', min: 3, unders: P }, { sel: '#prev-hole svg', min: 3, unders: P },
      { sel: '#tab-card .tab-label', min: 4.5, unders: P }, { sel: '#tab-entry .tab-label', min: 4.5, unders: P }, { sel: '.home-link', min: 4.5, unders: P },
      { sel: '#nav-par', min: 4.5, unders: P }, { sel: '.nav-stat span', min: 4.5, unders: P }, { sel: '#info-btn', min: 4.5, unders: OVER_ART },
      { sel: '#dist-btn', min: 4.5, unders: OVER_ART }, { sel: '#prog-n', min: 4.5, unders: P }, { sel: '#round-name', min: 4.5, unders: P },
      { sel: '#hole-n', min: 3, unders: P }, { sel: '.hole-u', min: 4.5, unders: P }, { sel: '#hole-name', min: 4.5, unders: P }, { sel: '#hole-strokes', min: 3, unders: P },
    ]);
    await modeTab(page, '상세').click();
    await page.getByRole('button', { name: '페어웨이' }).click();
    await atRest(page);
    await check('기록 상세', ['.tee-t', '.tee-t .val', '.tchip', ".dir[aria-pressed='true']", '.pen-lbl', '#name-second', '#name-short'].map((sel) => ({ sel, min: 4.5, unders: P })));
    await modeTab(page, '기본').click();
    await showCard(page);
    await settled(page);
    await check('스코어카드', [
      { sel: '.sh-stats dt', min: 4.5, unders: P }, { sel: '.ct-lbl .c-par', min: 4.5, unders: P }, { sel: '.ct-col .c-par', min: 4.5, unders: P }, { sel: '.nt-h small', min: 4.5, unders: P },
      { sel: ".m[data-tone='under'] b", min: 3, unders: P }, { sel: ".m[data-tone='par'] b", min: 3, unders: P }, { sel: '#sh-ring b', min: 3, unders: P },
      { sel: "#sc-switch [aria-checked='true']", min: 4.5, unders: P }, { sel: "#sc-switch [aria-checked='false']", min: 4.5, unders: P },
    ]);
    // The line under the tables is below the fold: read on the paint where it shows (off the screen nothing is read).
    await page.locator('#par-source').scrollIntoViewIfNeeded();
    await settled(page);
    await check('스코어카드', [{ sel: '#par-source', min: 4.5, unders: P }]);
    await menu(page);
    await check('메뉴', [{ sel: '#mi-big .mi-t b', min: 4.5 }, { sel: '#mi-big .mi-t small', min: 4.5 }, { sel: '#mi-contrast .mi-t b', min: 4.5 }, { sel: '#mi-contrast .mi-t small', min: 4.5 }]);
    // Every shortfall at once, each with its ratio; a check that read nothing under it (Infinity) is one.
    expect(found.filter((r) => !(Number.isFinite(r.ratio) && r.ratio! >= r.min)).map((r) => `${r.where} ${r.sel}: ${r.ratio?.toFixed(2) ?? (r.nothing ? 'nothing read under it' : 'not found')} < ${r.min}`)).toEqual([]);
  });
});

// v51 (the user's call): 메뉴 › 대비 높게 under 큰 글씨 follows the phone until it is switched; the switch is kept on
// this device, on or off, even against the phone.
test('메뉴 › 대비 높게 follows the phone until it is switched, and keeps the choice, even against the phone (v51)', async ({ page }) => {
  await open(page);
  const sw = page.locator('#mi-contrast');
  const body = page.locator('body');
  await menu(page);
  await expect(sw).toHaveAccessibleName(/대비 높게/);
  await expect(sw).toHaveAttribute('aria-checked', 'false');
  await expect(body).not.toHaveClass(/\bcontrast\b/);
  // Under 큰 글씨, in the same list.
  expect(await page.locator('#menu .menu-list .mi.tg').evaluateAll((list) => list.map((el) => el.id))).toEqual(['mi-big', 'mi-contrast', 'mi-voice']);
  // While nothing is chosen, the phone's setting decides, as it changes.
  await page.emulateMedia({ contrast: 'more' });
  await expect(sw).toHaveAttribute('aria-checked', 'true');
  await expect(body).toHaveClass(/\bcontrast\b/);
  await page.emulateMedia({ contrast: 'no-preference' });
  await expect(sw).toHaveAttribute('aria-checked', 'false');
  await expect(body).not.toHaveClass(/\bcontrast\b/);
  // On where the phone does not ask: the same rules, kept on this device across a reload.
  await sw.click();
  await expect(sw).toHaveAttribute('aria-checked', 'true');
  await expect(body).toHaveClass(/\bcontrast\b/);
  expect((await prefsOf(page)).contrast).toBe(true);
  expect(await glowsOf(page, '#hole-btn'), 'the hole ring').toEqual([]);
  expect(await glassOf(page, ['#sheet', '.nav-pill'])).toEqual([{ sel: '#sheet', blur: 'none', alpha: 1 }, { sel: '.nav-pill', blur: 'none', alpha: 1 }]);
  await page.reload();
  await expect(body).toHaveClass(/\bcontrast\b/);
  // Off: kept off, even where the phone then asks for more contrast.
  await menu(page);
  await sw.click();
  await expect(sw).toHaveAttribute('aria-checked', 'false');
  expect((await prefsOf(page)).contrast).toBe(false);
  await page.emulateMedia({ contrast: 'more' });
  await expect(body).not.toHaveClass(/\bcontrast\b/);
  await page.reload();
  await expect(body).not.toHaveClass(/\bcontrast\b/);
  expect((await glowsOf(page, '#hole-btn')).length, 'the hole ring glows again').toBe(1);
});

test('keeps the screen on while recording when the browser allows it, and works without it', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { wakeRequests: string[] };
    w.wakeRequests = [];
    Object.defineProperty(Navigator.prototype, 'wakeLock', {
      configurable: true,
      value: { request: async (type: string) => { w.wakeRequests.push(type); return { released: false, release: async () => {}, addEventListener() {} }; } },
    });
  });
  await open(page);
  await expect.poll(() => page.evaluate(() => (window as unknown as { wakeRequests: string[] }).wakeRequests)).toEqual(['screen']);
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'wakeLock', { configurable: true, value: { request: async () => { throw new DOMException('no', 'NotAllowedError'); } } });
  });
  await page.reload();
  await tap(page, 'driver');
  await expect(page.locator('#hole-strokes')).toHaveText('1');
});

test('can be added to the home screen', async ({ page, request }) => {
  await open(page);
  const href = await page.locator('link[rel="manifest"]').getAttribute('href');
  expect(href).toBe('./manifest.webmanifest');
  const manifest = await (await request.get(href!)).json();
  // The browser bar and the installed app's splash take the page's own ground, the palette's rough (v19), so the
  // first paint does not flash another colour; the manifest and the meta tag cannot read CSS, so they hold it as hex.
  const ground = await page.evaluate(() => {
    const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
    cv.fillStyle = getComputedStyle(document.body).backgroundColor;
    cv.fillRect(0, 0, 1, 1);
    return `#${[...cv.getImageData(0, 0, 1, 1).data.slice(0, 3)].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
  });
  expect(manifest).toMatchObject({
    name: 'Fairway Note', short_name: 'Fairway Note', start_url: './', scope: './', display: 'standalone',
    theme_color: ground, background_color: ground,
  });
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', manifest.theme_color);
  const decoded = (src: string) => page.evaluate(async (url) => {
    const img = new Image();
    img.src = url;
    await img.decode();
    return `${img.naturalWidth}x${img.naturalHeight}`;
  }, src);
  for (const icon of [...manifest.icons, { src: 'apple-touch-icon.png', sizes: '180x180' }] as { src: string; sizes: string }[]) {
    const response = await request.get(icon.src);
    expect(response.status(), icon.src).toBe(200);
    expect(response.headers()['content-type']).toBe('image/png');
    expect(await decoded(icon.src), icon.src).toBe(icon.sizes);
  }
  // The tab icon (public/favicon.svg) is drawn by hand for 16-20px since v53; decoding rejects if the SVG is broken.
  const favicon = (await page.locator('link[rel="icon"]').getAttribute('href'))!;
  await expect(decoded(favicon), favicon).resolves.toMatch(/^\d+x\d+$/);
});

// v53 (the user's pick of four concepts): the app icon is a dogleg hole seen from above. The first screen's header
// shows it at 20px beside the app's name, from the tab's own icon file, on the dark header.
test.describe('the app icon in the first screen’s header (v53)', () => {
  // A phone tall enough for the header's name (it steps aside below 700px). bypassCSP only because the test reads a
  // screenshot, and WebKit's screenshot adds a style of its own, which the page's CSP would refuse and report.
  test.use({ viewport: { width: 390, height: 844 }, bypassCSP: true });

  test('shows the app icon at 20px beside its name on the first screen, the hole drawn (v53)', async ({ page }) => {
    await page.goto('/');
    const logo = page.locator('#picker .pk-brand img');
    await expect(logo).toBeVisible();
    await expect(logo).toHaveAttribute('src', './favicon.svg');
    expect(await logo.evaluate((img: HTMLImageElement) => img.decode().then(() => img.complete))).toBe(true);
    const box = (await logo.boundingBox())!;
    // 20px, give or take the layout's float noise (Chromium reports 20.000002).
    expect(box.width).toBeCloseTo(20, 1);
    expect(box.height).toBeCloseTo(20, 1);
    // What the screen shows there: the flag's red and the fairway's green, so the hole was drawn and not an empty box.
    const shot = readPng(await page.screenshot({ clip: box, caret: 'initial' }));
    let red = 0;
    let green = 0;
    for (let i = 0; i < shot.rgba.length; i += 4) {
      const [r, g, b] = shot.rgba.subarray(i, i + 3);
      if (r > 150 && g < 110 && b < 100) red++;
      else if (g > 120 && g > r + 25 && g > b + 40) green++;
    }
    const all = shot.width * shot.height;
    expect(red / all, 'the flag').toBeGreaterThan(0.015);
    expect(green / all, 'the fairway and the green').toBeGreaterThan(0.12);
  });
});

/**
 * Lets the page copy and the test read what it copied. Chromium grants the clipboard permissions; WebKit cannot grant
 * them, so it gets a stand-in clipboard that keeps the copied text. The app's copy path is the same either way.
 */
async function useClipboard(page: Page, context: BrowserContext, browserName: string) {
  if (browserName === 'chromium') {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    return;
  }
  await page.addInitScript(() => {
    let copied = '';
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (text: string) => { copied = text; }, readText: async () => copied } });
  });
}

test('sends the round by email, shares it, or copies it', async ({ page, context, browserName }) => {
  await useClipboard(page, context, browserName);
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'share', { value: undefined, configurable: true });
  });
  await open(page);
  await menu(page, '결과 보내기');
  await expect(page.locator('#send-actions')).toBeHidden();
  await closeMenu(page);
  await tap(page, 'driver');
  await tap(page, 'approach');
  await tap(page, 'putts', 2);
  await menu(page, '결과 보내기');
  const url = new URL((await page.getByRole('link', { name: '이메일로 보내기' }).getAttribute('href'))!);
  expect(url.protocol).toBe('mailto:');
  expect(url.searchParams.get('subject')).toMatch(/^에버리스 골프리조트 새별·레이크 \d{4}년 \d{1,2}월 \d{1,2}일 라운드 4타 \(E\)$/);
  expect(url.searchParams.get('body')).toContain('1번 Par4: 4타 (E) 드1 그1 퍼2');
  await page.getByRole('button', { name: '결과 복사' }).click();
  await expect(page.locator('#send-status')).toContainText('복사했어요');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('1번 Par4: 4타 (E)');
});

test('saves the round as a CSV that Excel reads, and copies it as plain text for analysis', async ({ page, context, browserName }, testInfo) => {
  await useClipboard(page, context, browserName);
  await open(page);
  await tap(page, 'driver');
  await tap(page, 'approach');
  await tap(page, 'putts', 2);
  await next(page).click();
  await menu(page, '결과 보내기');
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'CSV 저장' }).click()]);
  expect(download.suggestedFilename()).toMatch(/^fairway-note-\d{4}-\d{2}-\d{2}\.csv$/);
  const file = testInfo.outputPath('round.csv');
  await download.saveAs(file);
  const bytes = readFileSync(file);
  // UTF-8 with a byte order mark, so Excel opens the Korean headers.
  expect([...bytes.subarray(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
  const rows = bytes.subarray(3).toString('utf8').split('\r\n');
  expect(rows[0]).toBe('홀,파,드라이버,그린까지,퍼트,OB,해저드,타수,파 대비,세컨,어프로치');
  // 세컨 and 어프로치 are the last two columns (v28), empty on a hole recorded in 기본.
  expect(rows[1]).toBe('1,4,1,1,2,0,0,4,0,,');
  expect(rows[2]).toBe('2,4,,,,,,,,,');
  expect(rows[19]).toBe('합계,4,1,1,2,0,0,4,0,,');
  await expect(page.locator('#send-status')).toContainText('CSV 파일을 저장했어요');
  await page.getByRole('button', { name: '분석용 텍스트 복사' }).click();
  await expect(page.locator('#send-status')).toContainText('분석용 텍스트를 복사했어요');
  const text = await page.evaluate(() => navigator.clipboard.readText());
  expect(text).toContain('골프장: 에버리스 골프리조트');
  expect(text).toContain('코스: 전반 새별 · 후반 레이크');
  expect(text).toContain('1 | 4 | 1 | 1 | - | - | 2 | 0 | 0 | 4 | E');
  expect(text).toContain('[잃은 타수]');
  expect(text).not.toMatch(/https?:/);
  expect(await sideScroll(page)).toBe(0);
});

test('shares the round with the phone share sheet', async ({ page }) => {
  await page.addInitScript(() => {
    (window as unknown as { shared: unknown[] }).shared = [];
    navigator.share = async (data) => { (window as unknown as { shared: unknown[] }).shared.push(data); };
  });
  await open(page);
  await tap(page, 'driver');
  await tap(page, 'putts', 2);
  await menu(page, '결과 보내기');
  await page.getByRole('button', { name: '공유하기' }).click();
  const shared = await page.evaluate(() => (window as unknown as { shared: { title: string; text: string }[] }).shared);
  expect(shared[0].title).toContain('3타 (-1)');
});

/* ---------- the summary's 공유: the round as an image (v16) ---------- */

type SharedData = { title?: string; text?: string; files: { name: string; type: string; size: number; head: number[] }[] };
const PNG_HEAD = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

/**
 * Stands in for the Web Share API: 'files' shares files too (as iPhone Safari does), 'text' shares only text, 'none'
 * has no share at all. Each share is kept in `window.shared`, with each file's name, type, size and first bytes.
 */
async function useShare(page: Page, mode: 'files' | 'text' | 'none') {
  await page.addInitScript((m) => {
    const w = window as unknown as { shared: unknown[] };
    w.shared = [];
    if (m === 'none') {
      Object.defineProperty(Navigator.prototype, 'share', { configurable: true, value: undefined });
      Object.defineProperty(Navigator.prototype, 'canShare', { configurable: true, value: undefined });
      return;
    }
    Object.defineProperty(Navigator.prototype, 'canShare', { configurable: true, value: (data?: ShareData) => (data?.files?.length ? m === 'files' : true) });
    Object.defineProperty(Navigator.prototype, 'share', {
      configurable: true,
      value: async (data: ShareData = {}) => {
        const files = [];
        for (const f of data.files ?? []) files.push({ name: f.name, type: f.type, size: f.size, head: [...new Uint8Array(await f.slice(0, 8).arrayBuffer())] });
        w.shared.push({ title: data.title, text: data.text, files });
      },
    });
  }, mode);
}

const sharedData = (page: Page) => page.evaluate(() => (window as unknown as { shared: SharedData[] }).shared);

/** Collects every request that leaves the page or sends something, as the first test in this file does. */
function outgoing(page: Page): string[] {
  const requests: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if ((url.hostname !== '127.0.0.1' && url.hostname !== 'localhost') || request.method() !== 'GET' || request.postData()) requests.push(request.url());
  });
  return requests;
}

/** The summary test's round (holes 1–3: a par, a birdie and a double with an OB, 14 strokes, +1), finished from 스코어카드. */
async function finishRound(page: Page) {
  await open(page);
  await seed(page, { 0: { driver: 1, approach: 1, putts: 2 }, 1: { driver: 1, approach: 1, putts: 1 }, 2: { driver: 1, ob: 1, approach: 3, putts: 2 } }, 3);
  await showCard(page);
  await page.locator('#finish-round').click();
  await page.getByRole('button', { name: '그대로 마치기' }).click();
  await expect(page.locator('#summary')).toBeVisible();
}

/** The preview: a tap on it does what the buttons do with the image, so it is kept out of the accessibility tree. */
const preview = (page: Page) => page.locator('#sum-card');
const previewImage = (page: Page) => preview(page).locator('img');

test('공유 in the summary shares the round as one PNG where the browser can share files', async ({ page }) => {
  await useShare(page, 'files');
  await finishRound(page);
  const summary = page.locator('#summary');
  // The image is drawn as the sheet opens, so 공유 can hand it over at once. Nothing to save where it can be shared.
  await expect(previewImage(page)).toBeVisible();
  await expect(page.locator('#sum-save')).toBeHidden();
  await expect(preview(page)).toHaveAttribute('aria-hidden', 'true');
  const date = (await stored(page)).date;
  await summary.getByRole('button', { name: '공유', exact: true }).click();
  await expect.poll(async () => (await sharedData(page)).length).toBe(1);
  const [data] = await sharedData(page);
  expect(data.files).toHaveLength(1);
  expect(data.files[0]).toMatchObject({ name: `fairway-note-${date}.png`, type: 'image/png', head: PNG_HEAD });
  expect(data.files[0].size).toBeGreaterThan(0);
  // The same title and text as the text share.
  expect(data.title).toMatch(/^에버리스 골프리조트 새별·레이크 \d{4}년 \d{1,2}월 \d{1,2}일 라운드 14타 \(\+1\)$/);
  expect(data.text).toContain('3번 Par5: 7타 (+2) 드1 그3 퍼2 OB 1');
  await expect(page.locator('#sum-status')).toHaveText('');
  // A tap on the preview, which carries a share badge, shares the same image.
  await expect(preview(page).locator('.b-share')).toBeVisible();
  await expect(preview(page).locator('.b-save')).toBeHidden();
  await preview(page).click();
  await expect.poll(async () => (await sharedData(page)).length).toBe(2);
  expect((await sharedData(page))[1].files).toEqual(data.files);
});

test('공유 in the summary shares the report text as before where the browser cannot share files, and the image can be saved', async ({ page }) => {
  await useShare(page, 'text');
  await finishRound(page);
  const summary = page.locator('#summary');
  await expect(previewImage(page)).toBeVisible();
  await summary.getByRole('button', { name: '공유', exact: true }).click();
  await expect.poll(async () => (await sharedData(page)).length).toBe(1);
  const [data] = await sharedData(page);
  expect(data.files).toEqual([]);
  expect(data.title).toMatch(/라운드 14타 \(\+1\)$/);
  expect(data.text).toContain('1번 Par4: 4타 (E) 드1 그1 퍼2');
  // The image the preview shows is still within reach: 이미지 저장 sits next to 공유.
  await expect(summary.getByRole('button', { name: '이미지 저장' })).toBeVisible();
});

test('without a share sheet the summary saves the image next to 결과 복사, which still copies the report', async ({ page, context, browserName }, testInfo) => {
  await useClipboard(page, context, browserName);
  await useShare(page, 'none');
  const requests = outgoing(page);
  await finishRound(page);
  const summary = page.locator('#summary');
  const date = (await stored(page)).date;
  const [download] = await Promise.all([page.waitForEvent('download'), summary.getByRole('button', { name: '이미지 저장' }).click()]);
  expect(download.suggestedFilename()).toBe(`fairway-note-${date}.png`);
  const file = testInfo.outputPath('card.png');
  await download.saveAs(file);
  const bytes = readFileSync(file);
  expect([...bytes.subarray(0, 8)]).toEqual(PNG_HEAD);
  // The IHDR chunk: 1080 wide, 1350 tall.
  expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([1080, 1350]);
  await expect(page.locator('#sum-status')).toHaveText(`이미지를 저장했어요 (fairway-note-${date}.png).`);
  await summary.getByRole('button', { name: '결과 복사' }).click();
  await expect(page.locator('#sum-status')).toContainText('복사했어요');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('1번 Par4: 4타 (E) 드1 그1 퍼2');
  // The preview carries a save badge, and a tap on it saves the same file.
  await expect(preview(page).locator('.b-save')).toBeVisible();
  await expect(preview(page).locator('.b-share')).toBeHidden();
  const [again] = await Promise.all([page.waitForEvent('download'), preview(page).click()]);
  expect(again.suggestedFilename()).toBe(`fairway-note-${date}.png`);
  expect(requests).toEqual([]);
});

test('the summary opens at once with a calm placeholder, then shows a small preview of the image', async ({ page }) => {
  // Holds the PNG encoding until the test lets it go.
  await page.addInitScript(() => {
    const w = window as unknown as { encode?: () => void };
    const toBlob = HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob = function (this: HTMLCanvasElement, ...args: Parameters<HTMLCanvasElement['toBlob']>) {
      w.encode = () => toBlob.apply(this, args);
    };
  });
  await useShare(page, 'files');
  await finishRound(page);
  // A plain deep-turf block, the image's own ground, with no badge until the image is there.
  await expect(preview(page)).toBeVisible();
  await expect(preview(page)).toHaveAttribute('data-state', 'drawing');
  await expect(previewImage(page)).toBeHidden();
  await expect(preview(page).locator('.sum-badge')).toBeHidden();
  expect(await preview(page).evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(await token(page, '--deep'));
  await expect.poll(() => page.evaluate(() => typeof (window as unknown as { encode?: () => void }).encode)).toBe('function');
  await page.evaluate(() => (window as unknown as { encode: () => void }).encode());
  await expect(previewImage(page)).toBeVisible();
  await expect(preview(page)).toHaveAttribute('data-state', 'ready');
  await expect(preview(page).locator('.sum-badge')).toBeVisible();
  await expect(previewImage(page)).toHaveAttribute('src', /^data:image\/png;base64,/);
  expect(await previewImage(page).evaluate((el: HTMLImageElement) => [el.naturalWidth, el.naturalHeight])).toEqual([1080, 1350]);
});

test('a summary with no finished hole has no image to preview or save', async ({ page }) => {
  await useShare(page, 'none');
  await open(page);
  await showCard(page);
  await page.locator('#finish-round').click();
  await page.getByRole('button', { name: '그대로 마치기' }).click();
  await expect(page.locator('#summary')).toBeVisible();
  await expect(page.locator('#sum-vs')).toHaveText('기록한 홀이 없어요');
  await expect(preview(page)).toBeHidden();
  await expect(page.locator('#sum-save')).toBeHidden();
});

test('draws, previews and shares the image without any request or new storage', async ({ page }) => {
  const requests = outgoing(page);
  await useShare(page, 'files');
  await finishRound(page);
  await expect(previewImage(page)).toBeVisible();
  await page.locator('#summary').getByRole('button', { name: '공유', exact: true }).click();
  await expect.poll(async () => (await sharedData(page)).length).toBe(1);
  expect(requests).toEqual([]);
  expect(await page.evaluate(() => ({ keys: Object.keys(localStorage).sort(), sessionStorage: sessionStorage.length, cookies: document.cookie })))
    .toEqual({ keys: [PREFS_KEY, STORAGE_KEY].sort(), sessionStorage: 0, cookies: '' });
  expect(await page.evaluate(async () => (await indexedDB.databases()).length)).toBe(0);
});

for (const [width, height] of [[360, 640], [390, 844]]) {
  test.describe(`the summary's image on a ${width}×${height} phone`, () => {
    test.use({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

    test('lines the preview and the share and save buttons up with the sheet, without sideways scrolling', async ({ page, context, browserName }) => {
      // No share sheet: the action row is at its fullest, 결과 복사 and 이미지 저장 before email and 보관.
      await useClipboard(page, context, browserName);
      await useShare(page, 'none');
      await finishRound(page);
      await expect(previewImage(page)).toBeVisible();
      const summary = page.locator('#summary');
      // Measured at rest: once the sheet has slid up and the image has faded in.
      await summary.evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)));
      // The sheet's inner edges: its box less its padding.
      const inner = await summary.evaluate((el) => {
        const r = el.getBoundingClientRect();
        const s = getComputedStyle(el);
        return { left: r.left + parseFloat(s.paddingLeft), right: r.right - parseFloat(s.paddingRight), outerLeft: r.left, outerRight: r.right };
      });
      const box = async (selector: string) => (await page.locator(selector).boundingBox())!;
      const ring = await box('#sum-ring');
      const card = await box('#sum-card');
      // The hero row runs from the inner left edge (the score ring) to the inner right edge (the preview), so it is
      // centred in the sheet. The preview is 4:5 like the image, smaller than the ring and centred on its line.
      expect(Math.abs(ring.x - inner.left)).toBeLessThanOrEqual(1);
      expect(Math.abs(card.x + card.width - inner.right)).toBeLessThanOrEqual(1);
      expect(Math.abs((ring.x - inner.outerLeft) - (inner.outerRight - (card.x + card.width)))).toBeLessThanOrEqual(1);
      expect(Math.abs(card.y + card.height / 2 - (ring.y + ring.height / 2))).toBeLessThanOrEqual(1);
      expect(card.height).toBeLessThan(ring.height);
      expect(card.width / card.height).toBeCloseTo(0.8, 2);
      // It keeps well clear of the close button above it (v23: the close sits on the title's line).
      const close = await box('#sum-close');
      expect(card.y - (close.y + close.height)).toBeGreaterThanOrEqual(24);
      // The image fills the preview exactly, and the badge sits inside its corner.
      const image = (await previewImage(page).boundingBox())!;
      for (const [v, k] of [[image.x, card.x], [image.y, card.y], [image.width, card.width], [image.height, card.height]]) expect(Math.abs(v - k)).toBeLessThanOrEqual(0.5);
      const badge = await box('#sum-card .sum-badge');
      expect(badge.x).toBeGreaterThanOrEqual(card.x);
      expect(badge.y).toBeGreaterThanOrEqual(card.y);
      expect(Math.abs(card.x + card.width - (badge.x + badge.width) - (card.y + card.height - (badge.y + badge.height)))).toBeLessThanOrEqual(0.5);
      // One row of buttons from edge to edge: the same height, on one line, with equal gaps, each glyph centred.
      // v49: a round button's circle (its word sits under it), and 보관 itself.
      const row = [await box('#sum-share .ra-ico'), await box('#sum-save .ra-ico'), await box('#sum-mail .ra-ico'), await box('#sum-archive')];
      expect(Math.abs(row[0].x - inner.left)).toBeLessThanOrEqual(1);
      expect(Math.abs(row[3].x + row[3].width - inner.right)).toBeLessThanOrEqual(1);
      const gaps = row.slice(1).map((b, k) => b.x - (row[k].x + row[k].width));
      for (const gap of gaps) expect(Math.abs(gap - gaps[0])).toBeLessThanOrEqual(1);
      for (const b of row) {
        expect(Math.abs(b.y - row[0].y)).toBeLessThanOrEqual(1);
        expect(Math.abs(b.height - row[0].height)).toBeLessThanOrEqual(1);
        expect(b.height).toBeGreaterThanOrEqual(48);
      }
      expect(Math.abs(row[0].width - row[1].width)).toBeLessThanOrEqual(1);
      for (const id of ['#sum-share', '#sum-save', '#sum-mail']) {
        const button = await box(`${id} .ra-ico`);
        const glyph = (await page.locator(`${id} svg`).boundingBox())!;
        expect(Math.abs(glyph.x + glyph.width / 2 - (button.x + button.width / 2)), id).toBeLessThanOrEqual(1);
        expect(Math.abs(glyph.y + glyph.height / 2 - (button.y + button.height / 2)), id).toBeLessThanOrEqual(1);
      }
      // 지난 라운드에 보관 stays on one line beside three round buttons.
      expect(await page.locator('#sum-archive').evaluate((el) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
      })).toBe(1);
      expect(await sideScroll(page)).toBe(0);
      expect(await summary.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
    });
  });
}

/* ---------- the bundled font (v24): Pretendard, so every phone lays text out with the same metrics ---------- */

/** The bundled font's faces as the page sees them, once it is laid out and every font it asked for has settled. */
const pretendardFaces = (page: Page) => page.evaluate(async () => {
  document.body.getBoundingClientRect();
  await document.fonts.ready;
  return [...document.fonts].filter((f) => f.family.replace(/["']/g, '') === 'Pretendard')
    .map((f) => ({ weight: f.weight === 'normal' ? '400' : f.weight, status: f.status }));
});
/** AGENTS.md's check that a font is really used: after `document.fonts.ready`, a face of the family has loaded. */
const loadedWeights = async (page: Page) => (await pretendardFaces(page)).filter((f) => f.status === 'loaded').map((f) => f.weight).sort();

test('opens and records offline after the first visit', async ({ page, context }) => {
  await open(page);
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('#hole-title')).toHaveText('1번 홀');
  expect(await page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true);
  // The stylesheet and the drawn course came from the cache too.
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('.clubs')!).display)).toBe('grid');
  await expect(page.locator('#course .green')).toHaveCount(1);
  // So did the font (v24): its faces load, none fails.
  expect((await pretendardFaces(page)).filter((f) => f.status === 'error')).toEqual([]);
  expect((await loadedWeights(page)).length).toBeGreaterThan(0);
  await tap(page, 'driver');
  await tap(page, 'hazard');
  await tap(page, 'putts', 2);
  await expect(page.locator('#hole-strokes')).toHaveText('4');
  await context.setOffline(false);
});

test('precaches every built file under the tool path', async ({ request }) => {
  const source = await (await request.get('sw.js')).text();
  for (const file of ['index.html', 'manifest.webmanifest', 'favicon.svg', 'icon-192.png', 'icon-512.png', 'icon-maskable-192.png', 'icon-maskable-512.png', 'apple-touch-icon.png']) expect(source).toContain(`"${file}"`);
  expect(source).toMatch(/"assets\/[^"]+\.js"/);
  expect(source).toMatch(/"assets\/[^"]+\.css"/);
  // The bundled font's three faces and its licence (v24).
  for (const face of ['Regular', 'SemiBold', 'ExtraBold']) expect(source).toMatch(new RegExp(`"assets/Pretendard-${face}\\.subset-[^"/]+\\.woff2"`));
  expect(source).toContain('"assets/Pretendard-LICENSE.txt"');
  // No icon set's notice (v25–v53 shipped Tabler's): every icon is the app's own drawing (v54).
  expect(source).not.toMatch(/tabler/i);
  expect(source).not.toMatch(/"\//);
  expect(source).not.toContain('design/');
});

/** Pretendard's own advances for 0 and 1 in the bundled subsets, in units of 2048 per em, read from the woff2s' hmtx
 * and GSUB tnum (v26): the tabular pair shares one advance at each weight. */
const FONT_ADVANCES = { 400: { tabular: 1258, zero: 1220, one: 898 }, 600: { tabular: 1314, zero: 1308, one: 940 }, 800: { tabular: 1368, zero: 1396, one: 980 } } as const;
const px = (units: number) => `${((units / 2048) * 40).toFixed(3)}px`;

test.describe('the bundled font (v24)', () => {
  test.use({ viewport: { width: 375, height: 553 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

  test('draws the app in Pretendard: one same-origin woff2 face per weight token, shown with swap, all three loaded by the first screens', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#picker')).toBeVisible();
    expect(await loadedWeights(page)).not.toEqual([]);
    // The @font-face rules: 400, 600 and 800 (--w-help, --w-label, --w-value), each a woff2 of the app's own build,
    // with no local() copy, which could be another version measuring differently.
    const faces = await page.evaluate(() => [...document.styleSheets].flatMap((sheet) => [...sheet.cssRules]
      .filter((rule): rule is CSSFontFaceRule => rule instanceof CSSFontFaceRule)
      .map((rule) => {
        const src = rule.style.getPropertyValue('src');
        const urls = [...src.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)].map((m) => new URL(m[1], sheet.href ?? location.href));
        const weight = rule.style.getPropertyValue('font-weight');
        return {
          family: rule.style.getPropertyValue('font-family').replace(/["']/g, ''),
          weight: weight === 'normal' ? '400' : weight,
          display: rule.style.getPropertyValue('font-display'),
          local: src.includes('local('),
          files: urls.map((url) => (url.origin === location.origin ? url.pathname.split('/').slice(-2).join('/') : url.href)),
        };
      })));
    expect(faces).toEqual([
      { family: 'Pretendard', weight: '400', display: 'swap', local: false, files: [expect.stringMatching(/^assets\/Pretendard-Regular\.subset-[^/]+\.woff2$/)] },
      { family: 'Pretendard', weight: '600', display: 'swap', local: false, files: [expect.stringMatching(/^assets\/Pretendard-SemiBold\.subset-[^/]+\.woff2$/)] },
      { family: 'Pretendard', weight: '800', display: 'swap', local: false, files: [expect.stringMatching(/^assets\/Pretendard-ExtraBold\.subset-[^/]+\.woff2$/)] },
    ]);
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--w-help').trim())).toBe('400');
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--w-label').trim())).toBe('600');
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--w-value').trim())).toBe('800');
    await page.getByRole('button', { name: '이 코스로 시작' }).click();
    await expect(page.locator('#picker')).toBeHidden();
    // A finished hole, so 스코어카드 has its table.
    await tap(page, 'driver');
    await tap(page, 'putts');
    await showCard(page);
    // The picker, 기록 and 스코어카드 use all three; none failed to load.
    expect(await loadedWeights(page)).toEqual(['400', '600', '800']);
    expect((await pretendardFaces(page)).filter((f) => f.status === 'error')).toEqual([]);
    // Pretendard comes first, the system fonts after it for anything it lacks.
    for (const selector of ['body', '#hole-n', '#count-driver', '#hole-strokes', '#scorecard .ct']) {
      expect(await page.locator(selector).first().evaluate((el) => getComputedStyle(el).fontFamily), selector)
        .toMatch(/^["']?Pretendard["']?, -apple-system, ["']?Apple SD Gothic Neo["']?, ["']?Noto Sans KR["']?, system-ui, sans-serif$/);
    }
  });

  test('keeps digits tabular in Pretendard wherever numbers line up, at each of the three weights', async ({ page }) => {
    await open(page);
    await tap(page, 'driver');
    await tap(page, 'putts');
    for (const selector of ['#hole-n', '#count-driver', '#hole-strokes', '#prog-p']) {
      expect(await page.locator(selector).evaluate((el) => getComputedStyle(el).fontVariantNumeric), selector).toContain('tabular-nums');
    }
    await showCard(page);
    expect(await page.locator('#scorecard .ct').first().evaluate((el) => getComputedStyle(el).fontVariantNumeric)).toContain('tabular-nums');
    // Unhinted advances everywhere (v26): Linux CI's FreeType hinted each glyph on its own, so Pretendard's tabular 1
    // came out 25px and its 0 24px at 40px although the font gives both 1258 units; phones never hint advances.
    for (const selector of ['body', '#scorecard .ct', '#hole-n', '#count-driver']) {
      expect(await page.locator(selector).first().evaluate((el) => getComputedStyle(el).textRendering), selector).toMatch(/^geometricprecision$/i);
    }
    // Ten ones and ten zeros in the page's own font: as wide as each other with tabular-nums, and far apart without
    // it, so the subset still carries tnum and the font is what draws them.
    // Each face is loaded for these very characters before anything is measured, and the page gets two frames to take
    // it up (v26): on Linux CI a face that load() had just returned still left the 400 digits in a system font once
    // (ones and zeros 10px apart with tabular-nums; Pretendard's tabular ones and zeros are one advance, 1258 units).
    const faces = await page.evaluate(async () => {
      const out: Record<string, number> = {};
      for (const weight of ['400', '600', '800']) out[weight] = (await document.fonts.load(`${weight} 40px Pretendard`, '0123456789')).length;
      await document.fonts.ready;
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      return out;
    });
    // The digits at one weight, with what the fonts behind Pretendard make of them, so a failure says which font drew.
    const digits = (weight: string) => page.evaluate((weight) => {
      const probe = document.createElement('span');
      probe.style.cssText = 'position: absolute; white-space: nowrap; font-size: 40px';
      probe.style.fontWeight = weight;
      const behind = probe.cloneNode() as HTMLElement;
      behind.style.fontFamily = getComputedStyle(document.body).fontFamily.replace(/^["']?Pretendard["']?,\s*/, '');
      document.body.append(probe, behind);
      const measure = (el: HTMLElement, numeric: string) => ['1111111111', '0000000000'].map((text) => {
        el.style.fontVariantNumeric = numeric;
        el.textContent = text;
        return Math.round(el.getBoundingClientRect().width * 1000) / 1000;
      });
      const tabular = measure(probe, 'tabular-nums');
      const proportional = measure(probe, 'proportional-nums');
      // One glyph's advance as drawn, to set beside the font's own (FONT_ADVANCES) when this ever fails.
      const glyph = (numeric: string, text: string) => {
        probe.style.fontVariantNumeric = numeric;
        probe.textContent = text;
        return Math.round(probe.getBoundingClientRect().width * 1000) / 1000;
      };
      const out = {
        tabular, proportional, behind: measure(behind, 'tabular-nums'),
        advances: { tabular: { 0: glyph('tabular-nums', '0'), 1: glyph('tabular-nums', '1') }, proportional: { 0: glyph('proportional-nums', '0'), 1: glyph('proportional-nums', '1') } },
        textRendering: getComputedStyle(probe).textRendering,
        tabularEqual: Math.abs(tabular[0] - tabular[1]) <= 0.5, proportionalApart: Math.abs(proportional[0] - proportional[1]) > 20,
      };
      probe.remove();
      behind.remove();
      return out;
    }, weight);
    for (const weight of ['400', '600', '800'] as const) {
      expect(faces[weight], `${weight}: a Pretendard face`).toBe(1);
      // Measured again for up to two seconds while the face takes over from the system font; the bounds stay ≤ 0.5px and
      // > 20px, and the widths, each glyph's advance as drawn and the font's own come with any failure.
      const font = FONT_ADVANCES[weight];
      const own = `the font's own at 40px: tabular 0 and 1 ${px(font.tabular)}, proportional 0 ${px(font.zero)} and 1 ${px(font.one)}`;
      await expect.poll(() => digits(weight), { message: `${weight}: tabular ones and zeros as wide as each other, proportional ones far apart (${own})`, timeout: 2000 })
        .toEqual(expect.objectContaining({ tabularEqual: true, proportionalApart: true }));
    }
  });

  test('keeps the hole number’s line box and baseline whatever system font sits behind Pretendard', async ({ page }) => {
    await open(page);
    // The hole number's box, its baseline (an empty inline-block sits on it) and the line it shares with "번 홀".
    const measure = () => page.evaluate(async () => {
      document.body.getBoundingClientRect();
      await document.fonts.ready;
      const n = document.querySelector('#hole-n')!;
      const probe = document.createElement('span');
      probe.style.display = 'inline-block';
      n.append(probe);
      const box = n.getBoundingClientRect();
      const line = document.querySelector('#hole-title')!.getBoundingClientRect();
      const baseline = probe.getBoundingClientRect().bottom;
      probe.remove();
      return { top: box.top, height: box.height, width: box.width, baseline: baseline - box.top, lineTop: line.top, lineHeight: line.height };
    });
    // The CSSOM may set a custom property under the page's CSP; nothing else changes.
    const stack = (value: string | null) => page.evaluate((v) => {
      if (v === null) document.documentElement.style.removeProperty('--font');
      else document.documentElement.style.setProperty('--font', v);
    }, value);
    for (const hole of [0, 9]) {
      if (hole === 9) await pickHole(page, 9);
      await atRest(page);
      const own = await measure();
      for (const fallback of ['serif', 'monospace', "Verdana, 'Arial Unicode MS', sans-serif"]) {
        await stack(`'Pretendard', ${fallback}`);
        const other = await measure();
        for (const key of Object.keys(own) as (keyof typeof own)[]) {
          expect(Math.abs(other[key] - own[key]), `hole ${hole + 1}, then ${fallback}: ${key} ${other[key]} vs ${own[key]}`).toBeLessThanOrEqual(0.1);
        }
      }
      await stack(null);
    }
  });
});

test('offers to reopen when a new version is waiting', async ({ page }) => {
  // The next deploy is the same ./sw.js URL with different bytes; the built file is changed in place and restored.
  const swPath = fileURLToPath(new URL('../dist/sw.js', import.meta.url));
  const original = readFileSync(swPath, 'utf8');
  try {
    await open(page);
    await page.evaluate(async () => { await navigator.serviceWorker.ready; });
    await page.reload();
    const prompt = page.getByRole('button', { name: '새 버전이 있어요. 다시 열기' });
    await expect(prompt).toHaveCount(0);
    await tap(page, 'driver');
    writeFileSync(swPath, `${original}\n// next deploy\n`);
    await page.evaluate(async () => { await (await navigator.serviceWorker.getRegistration())!.update(); });
    await expect(prompt).toBeVisible();
    await tap(page, 'putts');
    await expect(page.locator('#hole-strokes')).toHaveText('2');
    const reloaded = page.waitForEvent('load');
    await prompt.click();
    await reloaded;
    await expect(page.locator('#hole-strokes')).toHaveText('2');
    await expect(prompt).toHaveCount(0);
  } finally {
    writeFileSync(swPath, original);
  }
});

test('loads a round with unreadable tags, keeping its scores and the original value', async ({ page }) => {
  await page.goto('/');
  const holes = Array.from({ length: 18 }, () => ({ par: 4, driver: 0, approach: 0, putts: 0, ob: 0, mulligan: 0 }));
  holes[0] = { ...holes[0], driver: 1, putts: 2, tags: { driver: ['slice'], putts: [null, 'in'] } } as typeof holes[0];
  const value = JSON.stringify({ version: 1, date: '2026-11-19', current: 1, holes, lastEdited: Date.now() });
  await page.evaluate(([key, v]) => localStorage.setItem(key, v), [STORAGE_KEY, value]);
  await page.reload();
  await expect(page.locator('#notice')).toContainText('세부 기록 일부');
  await tap(page, 'driver');
  const all = await page.evaluate(() => Object.fromEntries(Object.entries(localStorage)));
  expect(Object.entries(all).filter(([k]) => k.startsWith('fairway-note:corrupt:')).map(([, v]) => v)).toEqual([value]);
  expect(JSON.parse(all[STORAGE_KEY]).holes[0].tags).toEqual({ putts: [null, 'in'] });
});

test.describe('course picker', () => {
  test.use({ viewport: { width: 375, height: 553 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

  test('offers the remembered course first and starts it with one tap', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#picker')).toBeVisible();
    // The sheet names the course; its nines are the rows right under the name (v23).
    await expect(page.locator('#picker-label')).toHaveText('에버리스 골프리조트');
    await expect(page.locator('#picker-chosen').getByRole('radio', { name: '새별' }).first()).toHaveAttribute('aria-checked', 'true');
    await expect(page.locator('#picker-chosen').getByRole('radio', { name: '레이크' }).nth(1)).toHaveAttribute('aria-checked', 'true');
    // The dialog itself has focus: not the search box (no keyboard) and not 이 코스로 시작 (no ring nobody asked for).
    await expect(page.locator('#picker')).toBeFocused();
    await expect(page.locator('#picker-search')).not.toBeFocused();
    const start = (await page.getByRole('button', { name: '이 코스로 시작' }).boundingBox())!;
    expect(start.y + start.height).toBeLessThanOrEqual(553);
    expect(await sideScroll(page)).toBe(0);
    const backPine = page.locator('#picker-chosen').getByRole('radio', { name: '파인' }).nth(1);
    await backPine.tap();
    await expect(backPine).toHaveAttribute('aria-checked', 'true');
    await page.getByRole('button', { name: '이 코스로 시작' }).tap();
    await expect(page.locator('#course-name')).toHaveText('에버리스 골프리조트 새별·파인');
    const pars = await page.locator('#scorecard .ct-col .c-par').allTextContents();
    expect(pars.slice(9, 18)).toEqual(['4', '4', '4', '5', '3', '4', '4', '3', '5']);
    await expect(page.locator('#par-source a')).toHaveText('공식 스코어카드');
    await page.reload();
    await expect(page.locator('#picker')).toBeHidden();
    await page.getByRole('button', { name: '메뉴' }).tap();
    await page.locator('#menu .mi', { hasText: '새 라운드' }).tap();
    await page.locator('#new-round').tap();
    await expect(page.locator('#picker-label')).toHaveText('에버리스 골프리조트');
    await expect(backPine).toHaveAttribute('aria-checked', 'true');
  });

  test('finds a course by initial consonants and area, and swaps the nines', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: '제주', exact: true }).tap();
    const regions = await page.locator('#picker-list .course:not(.custom) span').allTextContents();
    expect(regions.every((r) => r.startsWith('제주 '))).toBe(true);
    await page.getByRole('searchbox', { name: '골프장 검색' }).fill('ㅌㄷ');
    await page.locator('#picker-list button', { hasText: '테디밸리' }).tap();
    await page.getByRole('button', { name: '전·후반 바꾸기' }).tap();
    await page.getByRole('button', { name: '이 코스로 시작' }).tap();
    await expect(page.locator('#course-name')).toHaveText('테디밸리 골프앤리조트 밸리·테디');
  });

  test('starts an unlisted course with its name and par 4 on every hole', async ({ page }) => {
    await page.goto('/');
    await page.locator('#picker-list button', { hasText: '직접 입력' }).tap();
    await page.getByRole('textbox', { name: '골프장 이름' }).fill('동네 골프장');
    await page.getByRole('button', { name: '이 코스로 시작' }).tap();
    await expect(page.locator('#course-name')).toHaveText('동네 골프장');
    expect(new Set(await page.locator('#scorecard .ct-col .c-par').allTextContents())).toEqual(new Set(['4']));
    await expect(page.locator('#par-source')).toContainText('Par 4로 시작');
  });
});

test('keeps the pars of a round saved before courses could be chosen', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(([key, v]) => localStorage.setItem(key, v), [STORAGE_KEY, oldRound({ 0: { par: 3, driver: 1, putts: 2 } }, { date: '2026-11-19', lastEdited: Date.now() })]);
  await page.reload();
  await expect(page.locator('#picker')).toBeHidden();
  await expect(page.locator('#course-name')).toHaveText('에버리스 골프리조트 새별·레이크');
  expect((await page.locator('#scorecard .ct-col .c-par').allTextContents()).slice(0, 3)).toEqual(['3', '4', '4']);
  await expect(page.locator('#sum-strokes')).toHaveText('3');
});

/* ---------- alignment (v17): one grid on 스코어카드, 지난 라운드 and 코스 선택 ---------- */

// Helper names are this block's own (spanOf, within1px …): other versions' tests define rect and atRest at the top level.
type Span = { x: number; y: number; width: number; height: number };
/** The box of every element matching `selector`, in document order. */
const spansOf = (page: Page, selector: string): Promise<Span[]> => page.locator(selector).evaluateAll((list) => list.map((el) => {
  const r = el.getBoundingClientRect();
  return { x: r.x, y: r.y, width: r.width, height: r.height };
}));
async function spanOf(page: Page, selector: string): Promise<Span> {
  const [first] = await spansOf(page, selector);
  if (!first) throw new Error(`nothing matches ${selector}`);
  return first;
}
const endOf = (r: Span) => r.x + r.width;
const midOf = (r: Span) => r.x + r.width / 2;
/** Measure at rest: dialogs rise and sheets slide in for a moment when they open. */
const settled = (page: Page) => page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));
/** Within 1px: where the eye still reads one edge. */
function within1px(actual: number, expected: number, what: string) {
  expect(Math.abs(actual - expected), `${what}: ${actual.toFixed(1)} against ${expected.toFixed(1)}`).toBeLessThanOrEqual(1);
}
/** The alphabetic baseline of the first line of text in `selector`. */
const baselineOf = (page: Page, selector: string) => page.locator(selector).first().evaluate((el) => {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.textContent!.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT) });
  const text = walker.nextNode()!;
  const range = document.createRange();
  range.selectNodeContents(text);
  const style = getComputedStyle(text.parentElement!);
  const pen = document.createElement('canvas').getContext('2d')!;
  pen.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  // A line of text is drawn from the baseline less the font's ascent.
  return range.getClientRects()[0].top + pen.measureText(text.textContent!.trim()).fontBoundingBoxAscent;
});
/** Seven holes: par, birdie, double with an OB, bogey and worse on the front; two on the back. On hole 6. */
const SEVEN_HOLES = {
  0: { driver: 1, approach: 1, putts: 2 }, 1: { driver: 1, putts: 2 }, 2: { driver: 1, ob: 1, approach: 3, putts: 2 }, 3: { driver: 1, approach: 2, putts: 2 },
  4: { driver: 2, approach: 3, putts: 3 }, 9: { driver: 1, approach: 1, putts: 1 }, 10: { driver: 1, approach: 2, putts: 2 },
};

// v48: on a 320px phone and at 130% and 200% zoom too.
for (const [width, height] of [[360, 640], [375, 667], [390, 844], [320, 568], [277, 569], [195, 422]]) {
  test.describe(`lined up on a ${width}×${height} phone`, () => {
    test.use({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

    test('스코어카드: the hero and headings on the table edges, marks in their columns, the total in the 전반/후반 column, the legend on the hero columns', async ({ page }) => {
      await open(page);
      // Before any hole the total column is as blank as the subtotals above it: a dash, no to-par.
      await tab(page, '스코어카드').tap();
      await expect(page.locator('#tot-strokes')).toHaveText('–');
      await expect(page.locator('#tot-topar')).toHaveText('');
      await seed(page, SEVEN_HOLES, 5);
      await tab(page, '스코어카드').tap();
      await settled(page);
      const table = await spanOf(page, '#scorecard .ct');
      // The ring, the 퍼트·OB·해저드 tiles and each nine's heading start and end on the table's edges.
      within1px((await spanOf(page, '#sh-ring')).x, table.x, 'ring');
      const tiles = await spansOf(page, '#sc-hero .sh-stats > div');
      within1px(tiles[0].x, table.x, 'tiles, left');
      within1px(endOf(tiles[2]), endOf(table), 'tiles, right');
      within1px((await spanOf(page, '#scorecard .nt-h b')).x, table.x, 'nine name');
      // A score mark sits in the middle of its hole's column, under the hole number.
      const heads = await page.locator('#scorecard [data-hole] .c-hole').evaluateAll((list) => Object.fromEntries(list.map((el) => {
        const r = el.getBoundingClientRect();
        return [(el.parentElement as HTMLElement).dataset.hole, r.x + r.width / 2];
      })));
      const marks = await page.locator('#scorecard [data-hole] .c-score .m').evaluateAll((list) => list.map((el) => {
        const r = el.getBoundingClientRect();
        return { col: (el.closest('[data-hole]') as HTMLElement).dataset.hole!, x: r.x + r.width / 2 };
      }));
      expect(marks).toHaveLength(7);
      for (const m of marks) within1px(m.x, heads[m.col], `hole ${Number(m.col) + 1} mark`);
      // The round's total sits in the 전반/후반 column under the nines' subtotals; 합계 starts on the table's edge.
      within1px(midOf(await spanOf(page, '#tot-strokes')), midOf(await spanOf(page, '#scorecard .ct-sum .c-score')), '합계 in the 전반/후반 column');
      within1px((await spanOf(page, '#sc-sheet .tot h3')).x, table.x, '합계');
      // The legend's six marks sit on the hero tiles' three columns, under the 파 4 기준 line. Under 340px three of its
      // columns no longer fit, and it flows in two from the table's edge (v48).
      const items = await spansOf(page, '#legend li:not(.lg-cap)');
      expect(items).toHaveLength(6);
      if (width >= 340) items.forEach((item, i) => within1px(item.x, tiles[i % 3].x, `legend item ${i + 1}`));
      else within1px(items[0].x, table.x, 'legend, first item');
      // Both bar charts start and end their bars at the same x; text in a tile sits 12px in, in the hero and in 라운드 분석
      // (v26: behind 분석, then back to the tables).
      within1px((await spanOf(page, '#sc-hero .sh-stats dt')).x - tiles[0].x, 12, 'hero tile text');
      await page.getByRole('radio', { name: '분석', exact: true }).tap();
      await settled(page);
      const lost = await spanOf(page, '#lost-bars .bar');
      const spread = await spanOf(page, '#analysis .bar-track');
      within1px(lost.x, spread.x, 'bars, start');
      within1px(endOf(lost), endOf(spread), 'bars, end');
      const metric = await spanOf(page, '#analysis .metrics > div');
      within1px((await spanOf(page, '#analysis .metrics dt')).x - metric.x, 12, '분석 tile text');
      await page.getByRole('radio', { name: '스코어카드', exact: true }).tap();
      await settled(page);
      // 파 수정 keeps the same nine-column tables (v23): the heading and the hint keep their edges, the total its 전반 column.
      await page.locator('#edit-par').tap();
      await expect(page.locator('#edit-hint')).toBeVisible();
      await settled(page);
      const editing = await spanOf(page, '#scorecard .ct');
      within1px((await spanOf(page, '#scorecard .nt-h')).x, editing.x, '파 수정 heading');
      const hint = await spanOf(page, '#edit-hint');
      within1px(hint.x, editing.x, 'hint, left');
      within1px(endOf(hint), endOf(editing), 'hint, right');
      within1px(midOf(await spanOf(page, '#tot-strokes')), midOf(await spanOf(page, '#scorecard .ct-sum')), '합계 in 파 수정');
      expect(await sideScroll(page)).toBe(0);
    });

    test('지난 라운드: rows on the card edges, scores on their title baselines, an opened round’s total in its 전반/후반 column', async ({ page }) => {
      await open(page);
      await seed(page, SEVEN_HOLES, 5);
      await seedHistory(page, [10, 12, 8]);
      await tab(page, '지난 라운드').tap();
      await expect(pastItems(page)).toHaveCount(3);
      await settled(page);
      const card = await spanOf(page, '#history');
      const tiles = await spansOf(page, '#history-trends .metrics > div');
      // A row's text starts and ends where the trend tiles do; the card's first line sits as far from its top as from its side.
      within1px((await spanOf(page, '#history-list .past-when')).x, tiles[0].x, 'date');
      within1px((await spanOf(page, '#history-list .past-where')).x, tiles[0].x, 'course');
      within1px(endOf(await spanOf(page, '#history-list .past-score')), endOf(tiles[1]), 'score');
      within1px(endOf(await spanOf(page, '#history-list .past-meta')), endOf(tiles[1]), 'holes and putts');
      // v49: the card's first line is 지난 라운드 넣기, as wide as the tiles, with the tiles 12px under it.
      const enter = await spanOf(page, '#hist-enter');
      within1px(enter.y - card.y, tiles[0].x - card.x, 'top inset');
      within1px(enter.x, tiles[0].x, '지난 라운드 넣기, left');
      within1px(endOf(enter), endOf(tiles[1]), '지난 라운드 넣기, right');
      within1px(tiles[0].y - (enter.y + enter.height), 12, 'tiles under 지난 라운드 넣기');
      // 지금 라운드 puts its score on the title's baseline, as each row below does.
      within1px(await baselineOf(page, '#now-score'), await baselineOf(page, '#now-title'), '지금 라운드 score');
      within1px(await baselineOf(page, '#history-list .past-score'), await baselineOf(page, '#history-list .past-when'), 'row score');
      // An opened round: headings on the tables' edge, the total in the 전반/후반 column.
      await pastItems(page).first().tap();
      await expect(page.locator('#past')).toBeVisible();
      await settled(page);
      const nine = await spanOf(page, '#past-scorecard .ct');
      within1px((await spanOf(page, '#past-scorecard .nt-h')).x, nine.x, 'nine heading');
      within1px(midOf(await spanOf(page, '#past-scorecard .tot-n')), midOf(await spanOf(page, '#past-scorecard .ct-sum')), '합계 in the 전반/후반 column');
      // The round sits on paper: its analysis tiles must still show as tiles, or their 12px inset reads as a stray indent.
      const [tile, paper] = await page.evaluate(() => [document.querySelector('#past-analysis .metrics > div')!, document.querySelector('#past')!].map((el) => getComputedStyle(el).backgroundColor));
      expect(tile).not.toBe(paper);
      expect(await page.locator('#past').evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
    });

    test('코스 선택: search and rows share their edges, and the chosen course’s sheet lines up with them', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('#picker')).toBeVisible();
      await settled(page);
      const search = await spanOf(page, '.pk-search');
      const list = await spanOf(page, '#picker-list');
      within1px(search.x, list.x, 'search and list, left');
      within1px(endOf(search), endOf(list), 'search and list, right');
      // The search icon starts on the rows' text edge.
      const text = (await spanOf(page, '#picker-list .course b')).x;
      within1px((await spanOf(page, '.pk-search svg')).x, text, 'search icon');
      // The chosen course's sheet (a floating card since v41): the card on the list's edges, and its name, 18홀/9홀
      // and the start button on the rows' text edge, as far in from the right as the text is from the left.
      const inset = text - list.x;
      const foot = await spanOf(page, '.picker-foot');
      within1px(foot.x, list.x, 'sheet, left');
      within1px(endOf(foot), endOf(list), 'sheet, right');
      within1px((await spanOf(page, '#picker-label')).x, text, 'course name');
      within1px(endOf(await spanOf(page, '#picker-len')), endOf(list) - inset, '18홀/9홀');
      const start = await spanOf(page, '#picker-start');
      // v49: on the first screen 라운드 넣기 comes first in the start row (on a line of its own where the two do not fit).
      within1px((await spanOf(page, '#picker-enter')).x, text, '라운드 넣기, left');
      within1px(endOf(start), endOf(list) - inset, 'start, right');
      // 전반 and 후반 (새별, 레이크, 파인) as one grid: three equal columns, the 후반 row under the 전반 row, ending on the edge.
      const nines = await spansOf(page, '#picker-chosen .nine-pick button');
      expect(nines).toHaveLength(6);
      // At 200% three nines do not fit the sheet, and they scroll sideways as many nines always have (v17): 후반's
      // columns still sit under 전반's (v48).
      const scrolls = await page.locator('#picker-chosen .nine-pick').first().evaluate((el) => el.scrollWidth > el.clientWidth + 1);
      expect(scrolls, 'nines scroll').toBe(width === 195);
      for (const [i, b] of nines.entries()) {
        within1px(b.width, nines[scrolls ? i % 3 : 0].width, `nine ${i + 1} width`);
        within1px(b.x, nines[i % 3].x, `nine ${i + 1} column`);
      }
      if (!scrolls) within1px(endOf(nines[2]), endOf(list) - inset, 'nines, right');
    });
  });
}

for (const [width, height] of [[360, 640], [375, 553]]) {
  test.describe(`the first course picker on a ${width}×${height} phone`, () => {
    test.use({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

    test('carries 홈 back to 기록 at the top left where every view has it, and none on the first visit (v35, v37)', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('#picker')).toBeVisible();
      // v37: 홈 opens 기록 instead of the site. On the first visit there is no round to go back to: no 홈, as no 취소.
      const home = page.locator('#picker-home');
      await expect(home).toBeHidden();
      await expect(page.locator('#picker-cancel')).toBeHidden();
      await expect(page.locator('#picker a[href="../../"]')).toHaveCount(0);
      // From 새 라운드 mid-round, the picker covers the bar and its 홈, so it carries its own.
      await page.getByRole('button', { name: '이 코스로 시작' }).tap();
      await page.getByRole('button', { name: '메뉴' }).first().tap();
      await page.locator('#menu .mi', { hasText: '새 라운드' }).tap();
      await page.locator('#new-round').tap();
      await expect(page.locator('#picker')).toBeVisible();
      await expect(home).toBeVisible();
      await expect(home).toHaveText('홈');
      await expect(home).toHaveAccessibleName(/기록/);
      await settled(page);
      const box = (await home.boundingBox())!;
      expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(48);
      expect(Math.min(box.x, box.y)).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
      expect(box.y + box.height).toBeLessThanOrEqual(height);
      expect(await sideScroll(page)).toBe(0);
      // Since v35 in stage 4's place (it was a glass chip on the title's line, v29–v34): the box of the views' own 홈 under
      // the picker, at the top left on the top bar's line, quiet, with no fill.
      const views = await rect(page, '.app > .home-link');
      within1px(box.x, views.x, 'left, as on every view');
      within1px(midY(box), midY(views), 'on the top bar’s line');
      expect(await home.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgba(0, 0, 0, 0)');
      const size = await home.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
      expect(size).toBeGreaterThanOrEqual(13);
      // 취소 back to the app at the right end of the same line.
      const cancel = await rect(page, '#picker-cancel');
      within1px(cancel.x + cancel.width, width - 16, '취소 on the right inset');
      within1px(midY(cancel), midY(box), '취소 on 홈’s line');
      expect(Math.min(cancel.width, cancel.height)).toBeGreaterThanOrEqual(48);
    });
  });
}

/* ---------- past rounds and backup ---------- */

const HISTORY_KEY = 'fairway-note:history:v1';
const pastItems = (page: Page) => page.locator('#history-list .past-item');

/** Opens the page with nothing saved and starts the course the picker offers. */
async function openRound(page: Page) {
  await open(page);
}

/** Shows the 지난 라운드 tab. */
async function showPast(page: Page) {
  await tab(page, '지난 라운드').click();
  await expect(page.locator('#history')).toBeVisible();
}

/** Opens the menu's 백업과 복원. */
async function showBackup(page: Page) {
  await menu(page, '백업과 복원');
  await expect(page.locator('#backup')).toBeVisible();
}

/** Finishes the hole on screen in 4 (a drive, an approach, two putts) and moves to the next hole. */
async function parHole(page: Page) {
  await tap(page, 'driver');
  await tap(page, 'approach');
  await tap(page, 'putts', 2);
  await page.locator('#next-hole').click();
}

/** Accepts the next question and gives back its text. */
function accept(page: Page): Promise<string> {
  return new Promise((resolve) => page.once('dialog', (dialog) => {
    resolve(dialog.message());
    void dialog.accept();
  }));
}

/** Starts a new round from the menu with the course the picker offers, and gives back what the menu said would happen. */
async function startNewRound(page: Page): Promise<string> {
  await menu(page, '새 라운드');
  const question = (await page.locator('#new-question').textContent())!;
  await page.locator('#new-round').click();
  await page.getByRole('button', { name: '이 코스로 시작' }).click();
  await expect(page.locator('#picker')).toBeHidden();
  return question;
}

/** Puts finished 18-hole rounds (all par 4, two putts, 72 plus `bogeys` strokes) dated 1, 2, 3… October into the history. */
async function seedHistory(page: Page, bogeys: number[]) {
  await page.evaluate(([key, list]) => {
    const value = list.map((n, i) => {
      const date = `2026-10-${String(i + 1).padStart(2, '0')}`;
      const holes = Array.from({ length: 18 }, (_, h) => ({ par: 4, driver: 1, approach: h < n ? 2 : 1, putts: 2, ob: 0, mulligan: 0 }));
      return { id: `seed-${i}`, endedAt: Date.parse(`${date}T18:00:00`), round: { version: 1, date, current: 17, holes } };
    });
    localStorage.setItem(key, JSON.stringify(value));
  }, [HISTORY_KEY, bogeys] as const);
  await page.reload();
}

/** A saved round on `date` with hole 1 played as given and the player on hole 2. */
function savedRound(date: string, hole: { driver: number; approach: number; putts: number }) {
  const holes = Array.from({ length: 18 }, () => ({ par: 4, driver: 0, approach: 0, putts: 0, ob: 0, mulligan: 0 }));
  holes[0] = { ...holes[0], ...hole };
  return { version: 1, date, current: 1, holes };
}

/** Writes a file for the file picker into the test's output folder. */
function pickable(name: string, content: unknown): string {
  const path = test.info().outputPath(name);
  writeFileSync(path, typeof content === 'string' ? content : JSON.stringify(content));
  return path;
}

test.describe('saved records gone or unreadable', () => {
  const today = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  test('the first screen says when the saved round cannot be read, and restores it from a backup file', async ({ page }) => {
    await page.goto('/');
    // An ordinary first visit says nothing.
    await expect(page.locator('#picker')).toBeVisible();
    await expect(page.locator('#picker-missing')).toBeHidden();
    await page.evaluate((key) => localStorage.setItem(key, '{broken'), STORAGE_KEY);
    await page.reload();
    const card = page.locator('#picker-missing');
    await expect(card).toBeVisible();
    await expect(page.locator('#pm-title')).toHaveText('저장된 기록을 읽지 못했어요');
    expect(await sideScroll(page)).toBe(0);
    const file = pickable('restore.json', { app: 'fairway-note', format: 1, exportedAt: new Date().toISOString(), current: savedRound(today(), { driver: 1, approach: 1, putts: 2 }), history: [] });
    const chooser = page.waitForEvent('filechooser');
    await page.getByRole('button', { name: '백업 파일에서 복원' }).click();
    const asked = accept(page);
    await (await chooser).setFiles(file);
    expect(await asked).toContain('진행 중이던 라운드');
    // The round is back: the picker closes on it.
    await expect(page.locator('#picker')).toBeHidden();
    await expect(page.locator('#hole-title')).toHaveText('2번 홀');
    await expect(page.locator('#prog-n')).toHaveText('1홀까지');
  });

  test('a home-screen app that opens with nothing stored says it has no records yet and how to bring them, and takes back past rounds', async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true, configurable: true }));
    await page.goto('/');
    const card = page.locator('#picker-missing');
    await expect(card).toBeVisible();
    // v52 (the user's call): an app just added to the home screen has nothing stored either (an iPhone's keeps its own
    // records apart from Safari), so the card says what is true both ways, and how records come over.
    await expect(page.locator('#pm-title')).toHaveText('이 앱에는 아직 기록이 없어요');
    await expect(page.locator('#pm-text')).toHaveText('홈 화면 앱은 브라우저와 기록을 따로 둘 수 있어요. 브라우저에서 남긴 기록은 그 브라우저에서 백업 파일을 저장해 여기서 복원하면 옮겨져요. 처음이면 닫고 시작하세요.');
    // A backup with past rounds only: the card says what came back, and the course is still to choose.
    const file = pickable('past.json', { app: 'fairway-note', format: 1, exportedAt: new Date().toISOString(), current: null, history: [{ id: 'r1', endedAt: Date.now(), round: savedRound('2026-11-01', { driver: 1, approach: 1, putts: 2 }) }] });
    const chooser = page.waitForEvent('filechooser');
    await page.getByRole('button', { name: '백업 파일에서 복원' }).click();
    await (await chooser).setFiles(file);
    await expect(page.locator('#pm-status')).toContainText('지난 라운드 1개를 가져왔어요');
    await expect(page.locator('#picker')).toBeVisible();
    await page.locator('#pm-close').click();
    await expect(card).toBeHidden();
    await expect(page.getByRole('button', { name: '이 코스로 시작' })).toBeFocused();
    await page.getByRole('button', { name: '이 코스로 시작' }).click();
    await showPast(page);
    await expect(pastItems(page)).toHaveCount(1);
  });

  // v52 (the user's call): the card's title and both buttons in the sand's ink, as its words are. The dark theme's light
  // ink drew them on the sand at 1.11:1 (the title), 1.09:1 (백업 파일에서 복원) and 1.25:1 (닫기). Both cards, on every
  // phone, in 큰 글씨 and not.
  test('its title, words and both buttons read at 4.5:1 on the sand on every phone, in 큰 글씨 and not (v52)', async ({ page }) => {
    const found: string[] = [];
    const read = async (where: string) => {
      await expect(page.locator('#picker-missing')).toBeVisible();
      for (const [width, height] of [[360, 740], [375, 667], [390, 844], [375, 553]] as const) {
        await page.setViewportSize({ width, height });
        await settled(page);
        for (const r of await contrastOf(page, ['#pm-title', '#pm-text', '#pm-restore', '#pm-close'].map((sel) => ({ sel, min: 4.5 })))) {
          if (!(r.ratio! >= r.min)) found.push(`${where} ${width}×${height} ${r.sel}: ${r.ratio?.toFixed(2) ?? 'not found'}`);
        }
        // Its words run a line longer since v52: 이 코스로 시작 still ends on the screen under it.
        const start = await rect(page, '#picker-start');
        if (start.y + start.height > height + 0.5) found.push(`${where} ${width}×${height} 이 코스로 시작 ends ${Math.round(start.y + start.height - height)}px below the screen`);
      }
    };
    // Opened from the home screen with nothing stored.
    await page.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true, configurable: true }));
    await page.goto('/');
    await read('nothing stored');
    // A saved round that cannot be read, in 큰 글씨 and not.
    for (const big of [false, true]) {
      await page.evaluate(([round, prefs, on]) => {
        localStorage.setItem(round as string, '{broken');
        if (on) localStorage.setItem(prefs as string, JSON.stringify({ big: true }));
      }, [STORAGE_KEY, PREFS_KEY, big] as const);
      await page.reload();
      if (big) await expect(page.locator('body')).toHaveClass(/big/);
      await read(`unreadable${big ? ', 큰 글씨' : ''}`);
    }
    expect(found).toEqual([]);
  });
});

test('keeps a finished round among past rounds when a new one starts', async ({ page }) => {
  await openRound(page);
  await showPast(page);
  await expect(page.getByRole('heading', { name: '지난 라운드' })).toBeVisible();
  await expect(page.locator('#history-empty')).toBeVisible();
  await showEntry(page);
  await parHole(page);
  await tap(page, 'driver', 2);
  await tap(page, 'ob');
  await tap(page, 'putts', 2);
  expect(await startNewRound(page)).toBe('지금 라운드를 지난 라운드에 보관하고 새로 시작할까요?');
  await expect(page.locator('#sum-strokes')).toHaveText('0');
  await expect(page.locator('#hole-title')).toHaveText('1번 홀');

  await expect(pastItems(page)).toHaveCount(1);
  const item = pastItems(page).first();
  // v62: the day under its month's heading, the year in the heading.
  await expect(item.locator('.past-when')).toHaveText(/^\d{1,2}월 \d{1,2}일$/);
  await expect(page.locator('#history-list h3')).toHaveText([/^\d{4}년 \d{1,2}월$/]);
  await expect(item.locator('.past-where')).toHaveText('에버리스 골프리조트 새별·레이크');
  await expect(item.locator('.past-score')).toHaveText('9타 +1');
  await expect(item.locator('.past-meta')).toHaveText('2홀, 퍼트 4, OB 1');
  await expect(page.locator('#history-empty')).toBeHidden();
  await expect(page.locator('#history-status')).toContainText('라운드를 지난 라운드에 보관했어요');
  // Kept under its own key next to the new round, and still there after a reload.
  expect(await page.evaluate(() => Object.keys(localStorage).sort())).toEqual([HISTORY_KEY, PREFS_KEY, STORAGE_KEY].sort());
  await page.reload();
  await expect(pastItems(page)).toHaveCount(1);

  // A round with nothing finished is not kept, and the question says so.
  await tap(page, 'driver');
  expect(await startNewRound(page)).toBe('끝낸 홀이 없어 지난 라운드에 보관하지 않아요. 지금 라운드를 지우고 새로 시작할까요?');
  await expect(page.locator('#badge')).toHaveAttribute('data-tone', 'none');
  await expect(pastItems(page)).toHaveCount(1);
});

test('the earlier-day banner keeps the old round among past rounds too', async ({ page }) => {
  await openRound(page);
  await page.evaluate(([key, value]) => localStorage.setItem(key, JSON.stringify(value)), [STORAGE_KEY, savedRound('2026-01-01', { driver: 1, approach: 1, putts: 2 })] as const);
  await page.reload();
  // The course picker opens first for an earlier-day round; Esc closes it and the banner stays.
  await expect(page.locator('#picker')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#stale')).toBeVisible();
  const asked = accept(page);
  await page.locator('#stale-new').click();
  expect(await asked).toBe('지금 라운드를 지난 라운드에 보관하고 새로 시작할까요?');
  await page.getByRole('button', { name: '이 코스로 시작' }).click();
  await expect(page.locator('#stale')).toBeHidden();
  await expect(pastItems(page)).toHaveCount(1);
  await expect(pastItems(page).first().locator('.past-when')).toHaveText('1월 1일');
  await expect(page.locator('#history-list h3')).toHaveText(['2026년 1월']);
  await expect(pastItems(page).first().locator('.past-score')).toHaveText('4타 E');
});

test('a new course from the earlier-day picker keeps the earlier round among past rounds; going back keeps nothing', async ({ page }) => {
  await openRound(page);
  const earlier = (date: string) => page.evaluate(([key, value]) => localStorage.setItem(key, JSON.stringify(value)), [STORAGE_KEY, savedRound(date, { driver: 1, approach: 1, putts: 2 })] as const);
  await earlier('2026-01-01');
  await page.reload();
  await expect(page.locator('#picker')).toBeVisible();
  const asked = accept(page);
  await page.getByRole('button', { name: '이 코스로 시작' }).click();
  expect(await asked).toBe('2026년 1월 1일 라운드를 지난 라운드에 보관하고 새로 시작할까요?');
  await expect(page.locator('#picker')).toBeHidden();
  await expect(page.locator('#sum-strokes')).toHaveText('0');
  await expect(pastItems(page)).toHaveCount(1);
  await expect(pastItems(page).first().locator('.past-when')).toHaveText('1월 1일');
  await expect(page.locator('#history-list h3')).toHaveText(['2026년 1월']);

  // Going back continues the earlier round, so nothing new is kept.
  await earlier('2026-01-02');
  await page.reload();
  await page.locator('#picker-cancel').click();
  await expect(page.locator('#picker')).toBeHidden();
  await expect(page.locator('#sum-strokes')).toHaveText('4');
  await expect(pastItems(page)).toHaveCount(1);
});

test('opens a past round read-only with its report, and deletes it only after asking', async ({ page }) => {
  await openRound(page);
  await parHole(page);
  await tap(page, 'driver');
  await tap(page, 'putts', 2);
  await startNewRound(page);
  await tap(page, 'putts');

  await showPast(page);
  await pastItems(page).first().click();
  const dialog = page.locator('#past');
  await expect(dialog).toBeVisible();
  // Named by its day as 스코어카드 names the round (v35: the header's middle is 160px at 360); a round from another year
  // says the year beside its course (tested on its own).
  await expect(page.locator('#past-title')).toHaveText(/^\d{1,2}월 \d{1,2}일 라운드$/);
  await expect(page.locator('#past-course')).toHaveText('에버리스 골프리조트 새별·레이크');
  await expect(dialog.locator('.nine-tbl')).toHaveCount(2);
  // v50: each hole's column opens that hole's fixing (tested on its own); nothing here takes a stroke straight in.
  await expect(dialog.locator('#past-scorecard button[data-hole]')).toHaveCount(18);
  await expect(dialog.locator('.step, .pen')).toHaveCount(0);
  await expect(dialog.locator('.ct-sum .c-score').first()).toHaveText('7');
  await expect(dialog.locator('.headline')).toContainText('2홀 7타');
  const body = new URL((await dialog.getByRole('link', { name: '이메일로 보내기' }).getAttribute('href'))!).searchParams.get('body')!;
  expect(body).toContain('1번 Par4: 4타 (E) 드1 그1 퍼2');
  expect(body).toContain('2번 Par4: 3타 (-1) 드1 그0 퍼2');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  // The round being recorded is untouched.
  await expect(page.locator('#hole-strokes')).toHaveText('1');

  await pastItems(page).first().click();
  let question = '';
  page.once('dialog', (d) => {
    question = d.message();
    void d.dismiss();
  });
  await dialog.getByRole('button', { name: '이 라운드 지우기' }).click();
  // v50: right after, 되돌리기 brings it back (tested on its own).
  expect(question).toContain('지운 바로 뒤에는 되돌릴 수 있어요');
  await expect(dialog).toBeVisible();
  await expect(pastItems(page)).toHaveCount(1);
  await dialog.getByRole('button', { name: '닫기' }).click();
  await expect(dialog).toBeHidden();

  await pastItems(page).first().click();
  const asked = accept(page);
  await dialog.getByRole('button', { name: '이 라운드 지우기' }).click();
  await asked;
  await expect(dialog).toBeHidden();
  await expect(pastItems(page)).toHaveCount(0);
  await expect(page.locator('#history-empty')).toBeVisible();
  expect(await page.evaluate((key) => localStorage.getItem(key), HISTORY_KEY)).toBeNull();
});

test('saves a backup file and restores it in a fresh browser', async ({ page, browser }, testInfo) => {
  const outside: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if ((url.protocol.startsWith('http') && url.hostname !== '127.0.0.1' && url.hostname !== 'localhost') || request.method() !== 'GET') outside.push(`${request.method()} ${request.url()}`);
  });
  await openRound(page);
  await parHole(page);
  await startNewRound(page);
  await tap(page, 'driver');
  await tap(page, 'putts', 2);
  await showBackup(page);
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: '백업 파일 저장' }).click()]);
  expect(download.suggestedFilename()).toMatch(/^fairway-note-backup-\d{4}-\d{2}-\d{2}\.json$/);
  const file = testInfo.outputPath(download.suggestedFilename());
  await download.saveAs(file);
  const backup = JSON.parse(readFileSync(file, 'utf8'));
  expect(Object.keys(backup).sort()).toEqual(['app', 'current', 'exportedAt', 'format', 'history']);
  expect(backup).toMatchObject({ app: 'fairway-note', format: 1 });
  expect(Number.isNaN(Date.parse(backup.exportedAt))).toBe(false);
  expect(backup.history).toHaveLength(1);
  expect(backup.history[0]).toMatchObject({ id: expect.any(String), endedAt: expect.any(Number), round: { version: 1 } });
  expect(backup.history[0].round.holes[0]).toMatchObject({ driver: 1, approach: 1, putts: 2, hazard: 0 });
  expect(backup.current.holes[0]).toMatchObject({ driver: 1, approach: 0, putts: 2 });
  await expect(page.locator('#backup-status')).toContainText('백업 파일을 만들었어요');
  expect(outside).toEqual([]);

  const fresh = await browser.newContext({ baseURL: testInfo.project.use.baseURL });
  const other = await fresh.newPage();
  const errors: string[] = [];
  other.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  other.on('pageerror', (error) => errors.push(error.message));
  await openRound(other);
  await expect(pastItems(other)).toHaveCount(0);
  await showBackup(other);
  const chooser = other.waitForEvent('filechooser');
  await other.getByRole('button', { name: '백업 파일 가져오기' }).click();
  // This browser has nothing to lose, but the backup's round in progress still only replaces it when the player agrees.
  const asked = accept(other);
  await (await chooser).setFiles(file);
  expect(await asked).toContain('진행 중이던 라운드');
  await expect(other.locator('#backup-status')).toHaveText('지난 라운드 1개를 가져왔어요. 진행 중이던 라운드를 지금 라운드로 불러왔어요.');
  await expect(pastItems(other)).toHaveCount(1);
  await expect(other.locator('#hole-strokes')).toHaveText('3');
  // The same file again adds nothing.
  await other.locator('#backup-file').setInputFiles(file);
  await expect(other.locator('#backup-status')).toHaveText('가져온 지난 라운드는 없어요. 이미 있는 2개는 건너뛰었어요.');
  await expect(pastItems(other)).toHaveCount(1);
  await fresh.close();
  expect(errors).toEqual([]);
});

test('never replaces the round being recorded without asking', async ({ page }) => {
  await openRound(page);
  await parHole(page);
  const past = { id: 'from-backup', endedAt: Date.parse('2026-10-01T18:00:00'), round: savedRound('2026-10-01', { driver: 1, approach: 2, putts: 2 }) };
  const file = pickable('other-phone.json', {
    app: 'fairway-note', format: 1, exportedAt: '2026-11-02T00:00:00.000Z',
    current: savedRound('2026-11-01', { driver: 2, approach: 1, putts: 2 }), history: [past, { id: 'broken' }],
  });

  // Declining keeps this round and files the backup's round among past rounds.
  let question = '';
  page.once('dialog', (d) => {
    question = d.message();
    void d.dismiss();
  });
  await page.locator('#backup-file').setInputFiles(file);
  await expect(page.locator('#backup-status')).toHaveText('지난 라운드 1개를 가져왔어요. 진행 중이던 라운드는 지난 라운드에 넣었어요. 읽을 수 없는 1개는 넣지 않았어요.');
  expect(question).toContain('2026년 11월 1일');
  expect(question).toContain('지금 라운드는 지난 라운드에 보관해요');
  await expect(page.locator('#sum-strokes')).toHaveText('4');
  await expect(pastItems(page)).toHaveCount(2);

  // Agreeing keeps this round among past rounds first, then switches to the backup's.
  const another = pickable('third-phone.json', {
    app: 'fairway-note', format: 1, exportedAt: '2026-11-03T00:00:00.000Z',
    current: savedRound('2026-11-03', { driver: 1, approach: 0, putts: 1 }), history: [],
  });
  const asked = accept(page);
  await page.locator('#backup-file').setInputFiles(another);
  await asked;
  await expect(page.locator('#backup-status')).toHaveText('가져온 지난 라운드는 없어요. 진행 중이던 라운드를 지금 라운드로 불러왔어요.');
  await expect(page.locator('#sum-strokes')).toHaveText('2');
  await expect(page.locator('#stale')).toBeHidden();
  await expect(pastItems(page)).toHaveCount(3);
});

test('rejects files that are not a Fairway Note backup and changes nothing', async ({ page }) => {
  await openRound(page);
  await parHole(page);
  const status = page.locator('#backup-status');
  const files: [string, unknown][] = [
    ['notes.json', 'hello'],
    ['other-app.json', { app: 'other', format: 1, history: [] }],
    ['round.json', savedRound('2026-11-01', { driver: 1, approach: 1, putts: 2 })],
  ];
  for (const [name, content] of files) {
    await status.evaluate((el) => (el.textContent = ''));
    await page.locator('#backup-file').setInputFiles(pickable(name, content));
    await expect(status, name).toHaveText('Fairway Note 백업 파일이 아니에요. "백업 파일 저장"으로 만든 .json 파일을 골라 주세요.');
  }
  await page.locator('#backup-file').setInputFiles(pickable('newer.json', { app: 'fairway-note', format: 2, history: [] }));
  await expect(status).toContainText('더 새 버전의 Fairway Note가 만든 백업 파일이에요');
  await expect(page.locator('#sum-strokes')).toHaveText('4');
  await expect(pastItems(page)).toHaveCount(0);
  expect(await page.evaluate((key) => localStorage.getItem(key), HISTORY_KEY)).toBeNull();
});

test('shows past rounds and saves a backup offline after the first visit', async ({ page, context }) => {
  await openRound(page);
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await parHole(page);
  await startNewRound(page);
  await context.setOffline(true);
  await page.reload();
  await expect(pastItems(page)).toHaveCount(1);
  await showPast(page);
  await pastItems(page).first().click();
  await expect(page.locator('#past .nine-tbl')).toHaveCount(2);
  await page.getByRole('button', { name: '닫기' }).click();
  await showBackup(page);
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: '백업 파일 저장' }).click()]);
  expect(JSON.parse(readFileSync((await download.path())!, 'utf8')).history).toHaveLength(1);
  await context.setOffline(false);
});

test('leaves the past rounds alone while holes are tapped', async ({ page }) => {
  await openRound(page);
  await parHole(page);
  await startNewRound(page);
  await page.locator('#history-list li').first().evaluate((li) => li.setAttribute('data-mark', 'kept'));
  await parHole(page);
  // 멀리건 counts on its own row since v36: the menu, then its +.
  await menu(page);
  await page.getByRole('button', { name: '멀리건 하나 더하기' }).click();
  await closeMenu(page);
  await expect(page.locator('#history-list li[data-mark="kept"]')).toHaveCount(1);
});

test('keeps an unreadable history aside instead of overwriting it', async ({ page }) => {
  await openRound(page);
  await page.evaluate((key) => localStorage.setItem(key, '{"rounds": ['), HISTORY_KEY);
  await page.reload();
  await expect(page.locator('#history-note')).toContainText('따로 보관');
  await parHole(page);
  await startNewRound(page);
  const stored = await page.evaluate(() => Object.fromEntries(Object.entries(localStorage)));
  expect(Object.entries(stored).filter(([k]) => k.startsWith('fairway-note:corrupt:')).map(([, v]) => v)).toEqual(['{"rounds": [']);
  expect(JSON.parse(stored[HISTORY_KEY])).toHaveLength(1);
  await expect(page.locator('#history-note')).toBeHidden();
});

test('shows a round kept in another tab', async ({ context }) => {
  const first = await context.newPage();
  const second = await context.newPage();
  await openRound(first);
  // The second tab finds the round the first one started, so no picker opens there.
  await second.goto('/');
  await parHole(first);
  await startNewRound(first);
  await expect(pastItems(second)).toHaveCount(1);
  await expect(second.locator('#sum-strokes')).toHaveText('0');
});

test('shares the backup file where the browser can share files', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { sharedFiles: { name: string; type: string; text: string }[] };
    w.sharedFiles = [];
    Object.defineProperty(Navigator.prototype, 'canShare', { configurable: true, value: (data?: ShareData) => Boolean(data?.files?.length) });
    Object.defineProperty(Navigator.prototype, 'share', {
      configurable: true,
      value: async (data?: ShareData) => {
        for (const f of data?.files ?? []) w.sharedFiles.push({ name: f.name, type: f.type, text: await f.text() });
      },
    });
  });
  await openRound(page);
  await parHole(page);
  await showBackup(page);
  await page.getByRole('button', { name: '백업 파일 공유' }).click();
  await expect(page.locator('#backup-status')).toHaveText('백업 파일을 공유했어요.');
  const shared = await page.evaluate(() => (window as unknown as { sharedFiles: { name: string; type: string; text: string }[] }).sharedFiles);
  expect(shared).toHaveLength(1);
  expect(shared[0].name).toMatch(/^fairway-note-backup-\d{4}-\d{2}-\d{2}\.json$/);
  expect(shared[0].type).toBe('application/json');
  expect(JSON.parse(shared[0].text)).toMatchObject({ app: 'fairway-note', format: 1, history: [], current: { version: 1 } });
});

test('offers no file sharing where the browser cannot share files', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'canShare', { configurable: true, value: undefined });
  });
  await openRound(page);
  await showBackup(page);
  await expect(page.getByRole('button', { name: '백업 파일 저장' })).toBeVisible();
  await expect(page.locator('#backup-share')).toBeHidden();
});

for (const [width, height] of [[375, 553], [360, 640]]) {
  test.describe(`past rounds on a ${width}×${height} phone`, () => {
    test.use({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

    test('lists rounds with trends and opens one, all without sideways scrolling', async ({ page }) => {
      await openRound(page);
      // 82, 84, 80, 86, 81, 83, 79 strokes on 1–7 October.
      await seedHistory(page, [10, 12, 8, 14, 9, 11, 7]);
      await tab(page, '지난 라운드').tap();
      await expect(page.locator('#history')).toBeVisible();
      const sideways = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      await expect(pastItems(page)).toHaveCount(7);
      await expect(pastItems(page).first().locator('.past-score')).toHaveText('79타 +7');
      const trendsBox = page.locator('#history-trends');
      await expect(trendsBox).toContainText('라운드7회');
      // One value per tile, its qualifier small beside it (v23).
      await expect(trendsBox).toContainText('평균 타수82.1+10.1');
      await expect(trendsBox).toContainText('최근 5라운드81.8+9.8');
      await expect(trendsBox).toContainText('그린 적중44%');
      await expect(trendsBox.locator('svg polyline')).toHaveCount(1);
      await expect(trendsBox.locator('[role="img"]')).toHaveAttribute('aria-label', '최근 7라운드 타수: 82, 84, 80, 86, 81, 83, 79');
      expect(await sideways()).toBe(0);
      for (const item of await pastItems(page).all()) expect((await item.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      // The end of the list stays clear of the tab bar.
      await page.locator('#hist-view').evaluate((el) => el.scrollTo(0, el.scrollHeight));
      const bar = (await page.locator('#views').boundingBox())!;
      const lastItem = (await pastItems(page).last().boundingBox())!;
      expect(lastItem.y + lastItem.height).toBeLessThanOrEqual(bar.y);

      await pastItems(page).first().tap();
      const dialog = page.locator('#past');
      await expect(dialog).toBeVisible();
      const box = (await dialog.boundingBox())!;
      expect([box.x, box.y]).toEqual([0, 0]);
      expect(box.width).toBeCloseTo(width, 0);
      expect(box.height).toBeCloseTo(height, 0);
      expect(await dialog.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
      // The title bar with the close button stays at the top while the round scrolls.
      await dialog.evaluate((el) => el.scrollTo(0, el.scrollHeight));
      const close = dialog.getByRole('button', { name: '닫기' });
      const closeBox = (await close.boundingBox())!;
      expect(closeBox.y).toBeGreaterThanOrEqual(0);
      expect(closeBox.y + closeBox.height).toBeLessThanOrEqual(80);
      expect(closeBox.height).toBeGreaterThanOrEqual(44);
      const remove = (await dialog.getByRole('button', { name: '이 라운드 지우기' }).boundingBox())!;
      expect(remove.y + remove.height).toBeLessThanOrEqual(height);
      await close.tap();
      await expect(dialog).toBeHidden();
      // The backup buttons sit in the menu, inside the screen.
      await page.getByRole('button', { name: '메뉴' }).tap();
      await page.locator('#menu .mi', { hasText: '백업과 복원' }).tap();
      for (const name of ['백업 파일 저장', '백업 파일 가져오기']) {
        const button = (await page.getByRole('button', { name }).boundingBox())!;
        expect(button.y + button.height, name).toBeLessThanOrEqual(height);
        expect(button.height, name).toBeGreaterThanOrEqual(44);
      }
      expect(await page.locator('#menu').evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
    });
  });
}

/* ---------- v20: each club's capsule splits in half, the top adds a stroke and the bottom takes one off ---------- */

/** A club's capsule, its two halves and its count. */
const capsule = async (page: Page, key: string) => ({
  pill: await rect(page, `.club-${key} .pill`),
  plus: await rect(page, `.club-${key} .plus`),
  minus: await rect(page, `.club-${key} .minus`),
  count: await rect(page, `#count-${key}`),
});

test.describe('the split capsule on a 375×667 touch phone (v20)', () => {
  test.use({ viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

  test('a tap on the top half adds one and on the bottom half takes one off, right up to the midline, with a brief cue; at 0 the bottom half rests', async ({ page }) => {
    await open(page);
    const { pill } = await capsule(page, 'driver');
    const x = pill.x + pill.width / 2;
    const mid = pill.y + pill.height / 2;
    await page.touchscreen.tap(x, pill.y + 12);
    await expect(count(page, 'driver')).toHaveText('1');
    await expect(page.locator('.club-driver .plus .cue')).toBeVisible();
    await expect(page.locator('.club-driver .plus .cue')).toHaveText('+1');
    // Over the count, just above and just below the midline: the count is not a button of its own.
    await page.touchscreen.tap(x, mid - 6);
    await expect(count(page, 'driver')).toHaveText('2');
    await page.touchscreen.tap(x, mid + 6);
    await expect(count(page, 'driver')).toHaveText('1');
    await expect(page.locator('.club-driver .minus .cue')).toBeVisible();
    await expect(page.locator('.club-driver .minus .cue')).toHaveText('−1');
    await page.touchscreen.tap(x, pill.y + pill.height - 12);
    await expect(count(page, 'driver')).toHaveText('0');
    // At 0 the bottom half takes nothing off and looks it.
    const minus = page.getByRole('button', { name: '드라이버 하나 빼기' });
    await expect(minus).toBeDisabled();
    await page.touchscreen.tap(x, pill.y + pill.height - 12);
    await expect(count(page, 'driver')).toHaveText('0');
    // The cues go again on their own.
    await expect(page.locator('.club-driver .cue')).toHaveCount(2);
    await expect(page.locator('.club-driver .cue:visible')).toHaveCount(0);
    // Each half is the button with the club's name: the top half from the capsule's top to its midline, the bottom from there.
    const top = (await page.getByRole('button', { name: '드라이버 하나 더하기' }).boundingBox())!;
    expectAligned(top.y, pill.y, 'top half from the top');
    expectAligned(top.y + top.height, mid, 'top half to the midline');
    const bottom = (await minus.boundingBox())!;
    expectAligned(bottom.y, mid, 'bottom half from the midline');
    expectAligned(bottom.y + bottom.height, pill.y + pill.height, 'bottom half to the bottom');
  });

  test('a long press on either half opens the 0 … 5+ picker, and letting go counts nothing', async ({ page }) => {
    await open(page);
    for (const [where, before] of [['top', '0'], ['bottom', '2']] as const) {
      const { pill } = await capsule(page, 'putts');
      await page.mouse.move(pill.x + pill.width / 2, where === 'top' ? pill.y + 16 : pill.y + pill.height - 16);
      await page.mouse.down();
      await expect(page.locator('#numpick')).toBeVisible();
      await page.mouse.up();
      await expect(count(page, 'putts')).toHaveText(before);
      await page.getByRole('button', { name: '2번', exact: true }).click();
      await expect(page.locator('#numpick')).toBeHidden();
      await expect(count(page, 'putts')).toHaveText('2');
    }
  });
});

for (const [width, height] of [[360, 640], [375, 553], [375, 667], [390, 844]]) {
  test.describe(`the split capsules on a ${width}×${height} phone (v20)`, () => {
    test.use({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

    test('each half is a 48px button from the capsule’s edge to its midline, the count sits on the midline, and the name button stands above', async ({ page }) => {
      await open(page);
      for (const mode of ['기본', '상세'] as const) {
        await page.getByRole('button', { name: mode, exact: true }).click();
        await atRest(page);
        for (const key of KEYS[mode]) {
          const { pill, plus, minus, count: n } = await capsule(page, key);
          const where = `${mode} ${key}`;
          const mid = pill.y + pill.height / 2;
          expectAligned(plus.y, pill.y, `${where}: top half from the top`);
          expectAligned(plus.y + plus.height, mid, `${where}: top half to the midline`);
          expectAligned(minus.y, mid, `${where}: bottom half from the midline`);
          expectAligned(minus.y + minus.height, pill.y + pill.height, `${where}: bottom half to the bottom`);
          for (const half of [plus, minus]) {
            expect(half.height, `${where}: half height`).toBeGreaterThanOrEqual(48);
            expectAligned(half.x, pill.x, `${where}: half left`);
            expectAligned(half.x + half.width, pill.x + pill.width, `${where}: half right`);
          }
          expectAligned(n.y + n.height / 2, mid, `${where}: count on the midline`);
          expectAligned(n.x + n.width / 2, midX(pill), `${where}: count centred`);
          // The way to the club's shot details: its name, a button of at least 44px over its own column, above the capsule.
          const name = await rect(page, `#lbl-${key}`);
          const col = await rect(page, `.club-${key}`);
          expect(name.height, `${where}: name button height`).toBeGreaterThanOrEqual(44);
          expect(name.y + name.height, `${where}: name above the capsule`).toBeLessThanOrEqual(pill.y + 0.5);
          expect(name.x, `${where}: name in its column`).toBeGreaterThanOrEqual(col.x - 0.5);
          expect(name.x + name.width, `${where}: name in its column`).toBeLessThanOrEqual(col.x + col.width + 0.5);
          // 기본's names carry a chevron; 상세's four columns (v28) are too narrow for it beside 어프로치, so each name is
          // a chip as wide as its capsule instead.
          if (mode === '기본') await expect(page.locator(`#lbl-${key} .lbl-chev`)).toBeVisible();
          else {
            await expect(page.locator(`#lbl-${key} .lbl-chev`)).toBeHidden();
            expectAligned((await rect(page, `#lbl-${key} .lbl-in`)).width, pill.width, `${where}: name chip as wide as its capsule`);
          }
        }
        expect(await sideScroll(page)).toBe(0);
        expect(await page.locator('#sheet').evaluate((el) => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(1);
      }
    });
  });
}

test('an old saved round shows its approach shots under 그린까지, keeping the count, the key and the details (v20, v28)', async ({ page }) => {
  await page.goto('/');
  // Saved before the rename: the stored key stays `approach`, its tags too.
  await page.evaluate((key) => {
    const d = new Date();
    const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const holes = Array.from({ length: 18 }, () => ({ par: 4, driver: 0, approach: 0, putts: 0, ob: 0, mulligan: 0 }));
    holes[0] = { ...holes[0], driver: 1, approach: 2, putts: 1, tags: { approach: ['hazard', 'short'] } } as typeof holes[0];
    localStorage.setItem(key, JSON.stringify({ version: 1, date, current: 0, holes, lastEdited: Date.now() }));
  }, STORAGE_KEY);
  await page.reload();
  await expect(page.locator('#entry')).toBeVisible();
  await expect(page.locator('#lbl-approach .club-name')).toHaveText('그린까지');
  await expect(count(page, 'approach')).toHaveText('2');
  await expect(page.getByRole('group', { name: '그린까지', exact: true }).getByText('그린까지 2', { exact: true })).toBeAttached();
  await expect(page.locator('#lbl-approach')).toHaveClass(/tagged/);
  await page.getByRole('button', { name: '그린까지 하나 더하기' }).click();
  expect((await stored(page)).holes[0]).toMatchObject({ approach: 3, tags: { approach: ['hazard', 'short'] } });
  await showCard(page);
  await expect(page.locator('#analysis .details')).toContainText('그린까지: 짧게 1 · 해저드 1');
  // Nothing on it is split (v28): no 세컨 or 어프로치 anywhere on 스코어카드, and the old names are gone.
  await expect(page.locator('#card-view')).not.toContainText('어프로치');
  await expect(page.locator('#card-view')).not.toContainText('아이언');
});

// v39 (the user: "투명도 50% 까지도 허용", borderless glass): the switcher's pill and arrows are map glass, half see-through
// with a light blur (v42, the user's call: frostier, .64 and a 10px blur); the card is deep glass with a stronger blur; the ring is opaque ("투명도가 있으면 오히려 어색함") with
// a 1.5px lime edge. None has an outline or a border (v30's opaque white is gone).
test('the hole switcher is a window and two keys round an opaque ring and the entry card deep glass, none outlined (v56; map glass v39–v55, opaque white v30–v38)', async ({ page }) => {
  await open(page);
  const look = (selector: string) => page.locator(selector).evaluate((el) => {
    const s = getComputedStyle(el);
    return { bg: s.backgroundColor, image: s.backgroundImage, filter: s.backdropFilter || s.getPropertyValue('-webkit-backdrop-filter') || 'none', shadow: s.boxShadow, outline: s.outlineStyle, border: s.borderTopWidth };
  });
  // v56 (the user's pick of 시안 C): Par · the ring · HCP in a window set into the glass (darker, the map glass's blur
  // kept, its shade inside), ‹ and › metal keys (solid, the grain over the face, no blur).
  const window = await look('#entry .nav-pill');
  expect(window.bg).toBe(WINDOW);
  expect(window.filter).toBe('blur(10px) saturate(1.2)');
  expect(window.shadow).toContain('inset');
  expect([window.outline, window.border]).toEqual(['none', '0px']);
  for (const selector of ['#prev-hole', '#next-hole']) {
    const s = await look(selector);
    expect(s.bg, selector).toBe(KEY);
    expect(s.image, selector).toContain('repeating-linear-gradient');
    expect(s.shadow, selector).toBe(KEY_RING);
    expect(s.filter, selector).toBe('none');
    expect([s.outline, s.border], selector).toEqual(['none', '0px']);
  }
  const ring = await look('#hole-btn');
  // Opaque: every stop of its gradient is a solid colour.
  expect(ring.image).toMatch(/^radial-gradient\(/);
  expect(ring.image).not.toMatch(/rgba\(/);
  // v46 (the user: "선이 깔끔하게"): the ring's lime edge is 1px; its glow stays, the only one ("홀 링에만 남기기").
  expect(ring.shadow).toContain('rgb(196, 224, 79) 0px 0px 0px 1px');
  const card = await look('#sheet');
  expect(card.image).toBe('linear-gradient(rgba(14, 30, 21, 0.62), rgba(10, 22, 15, 0.74))');
  expect(card.filter).toBe('blur(18px) saturate(1.4)');
  expect([card.outline, card.border]).toEqual(['none', '0px']);
});

/* ---------- 클럽 상세 패널 (v18): a tap on a club's name above its capsule (v20) opens that club's shot details for this hole ---------- */

const panel = (page: Page) => page.locator('#shot-panel');
/** What opens a club's panel (v20): the button with its name and icon above the capsule. */
const numberOf = (page: Page, key: string) => page.locator(`#lbl-${key}`);
const panelChip = (page: Page, name: string) => panel(page).locator('#sp-chips').getByRole('button', { name, exact: true });
const panelShot = (page: Page, index: number) => panel(page).locator(`#sp-shots [data-shot="${index}"]`);
/** What the panel calls one of the club's shots: 1번째 티샷, 2번째 샷, 2번째 퍼트. */
const NOUN: Record<string, string> = { driver: '티샷', approach: '샷', putts: '퍼트' };
/** Each club's chips row by row: left, the target and right, then long and short, then the rest. */
const PANEL_CHIPS: Record<string, string[]> = {
  driver: ['좌', '페어웨이', '우', '길게', '짧게', '많이 좌', '헛스윙', '많이 우', '좌 OB', '뒤땅/토핑', '우 OB'],
  approach: ['좌', '온그린', '우', '길게', '짧게', '해저드', '헛스윙'],
  putts: ['좌', '들어감', '우', '길게', '짧게'],
};

test('a tap on a club’s name opens its detail panel; a chip records the shot, sends and stores nothing new, and survives a reload', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if ((url.hostname !== '127.0.0.1' && url.hostname !== 'localhost') || request.method() !== 'GET' || request.postData()) requests.push(request.url());
  });
  await open(page);
  await expect(panel(page)).toBeHidden();
  const picks: [string, string][] = [['approach', '해저드'], ['driver', '우'], ['putts', '들어감']];
  for (const [key, chip] of picks) {
    await tap(page, key);
    const num = numberOf(page, key);
    await expect(num).toHaveAccessibleName(`${LABEL[key]} 샷 세부`);
    await num.click();
    await expect(page.getByRole('dialog', { name: `${LABEL[key]} 1번째 ${NOUN[key]}` })).toBeVisible();
    await expect(num).toHaveAttribute('aria-expanded', 'true');
    await expect(panel(page).locator('#sp-chips button:visible')).toHaveText(PANEL_CHIPS[key]);
    // One shot: nothing to choose between.
    await expect(panel(page).locator('#sp-shots')).toBeHidden();
    await panelChip(page, chip).click();
    await expect(panelChip(page, chip)).toHaveAttribute('aria-pressed', 'true');
    await expect(panel(page).locator('#sp-chips [aria-pressed="true"]')).toHaveCount(1);
    await page.keyboard.press('Escape');
    await expect(panel(page)).toBeHidden();
    // A quiet dot on the name says the club has details on this hole.
    await expect(num).toHaveClass(/tagged/);
    await expect(num).toHaveAccessibleName(`${LABEL[key]} 샷 세부 1개`);
  }
  await expect(page.locator('#hole-strokes')).toHaveText('3');
  expect((await stored(page)).holes[0].tags).toEqual({ driver: ['right'], approach: ['hazard'], putts: ['in'] });

  await page.reload();
  for (const [key, chip] of picks) {
    await expect(numberOf(page, key)).toHaveClass(/tagged/);
    await numberOf(page, key).click();
    await expect(panelChip(page, chip)).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('Escape');
  }
  // The analysis and the report carry them, as on the live site.
  await showCard(page);
  await expect(page.locator('#analysis .details')).toContainText('그린까지: 해저드 1');

  expect(requests).toEqual([]);
  expect(await page.evaluate(() => ({ keys: Object.keys(localStorage).sort(), sessionStorage: sessionStorage.length, cookies: document.cookie })))
    .toEqual({ keys: [PREFS_KEY, STORAGE_KEY].sort(), sessionStorage: 0, cookies: '' });
  expect(await page.evaluate(async () => (await indexedDB.databases()).length)).toBe(0);
});

test('+ and − change a club’s count in one tap and never open its panel', async ({ page }) => {
  await open(page);
  for (const key of ['driver', 'approach', 'putts']) {
    await tap(page, key);
    await expect(count(page, key)).toHaveText('1');
    await tap(page, key);
    await expect(count(page, key)).toHaveText('2');
    await page.getByRole('button', { name: `${LABEL[key]} 하나 빼기` }).click();
    await expect(count(page, key)).toHaveText('1');
    await expect(panel(page)).toBeHidden();
  }
  await expect(page.locator('#hole-strokes')).toHaveText('3');
  await expect(page.locator('#undo-said')).toHaveText('퍼터 −1');
});

test('a long press on a club’s capsule still opens the 0 … 5+ picker, never the panel', async ({ page }) => {
  await open(page);
  await longPress(page, 'approach');
  await expect(page.locator('#np-title')).toHaveText('그린까지 몇 번 쳤나요?');
  await expect(panel(page)).toBeHidden();
  await page.getByRole('button', { name: '2번', exact: true }).click();
  await expect(page.locator('#numpick')).toBeHidden();
  await expect(count(page, 'approach')).toHaveText('2');
  await expect(page.locator('#undo-said')).toHaveText('그린까지 2로');
  await expect(panel(page)).toBeHidden();
  // Once more with details on the club: the picker, not the panel.
  await numberOf(page, 'approach').click();
  await panelChip(page, '짧게').click();
  await page.keyboard.press('Escape');
  await longPress(page, 'approach');
  await expect(panel(page)).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(page.locator('#numpick')).toBeHidden();
  await expect(count(page, 'approach')).toHaveText('2');
});

test('Escape, the close button and a tap outside close the panel, and focus goes back to the club’s name', async ({ page }) => {
  await open(page);
  await tap(page, 'putts');
  const num = numberOf(page, 'putts');
  await expect(num).toHaveAttribute('aria-haspopup', 'dialog');
  await num.click();
  await expect(panel(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(panel(page)).toBeHidden();
  await expect(num).toBeFocused();
  await expect(num).toHaveAttribute('aria-expanded', 'false');
  await num.click();
  await panel(page).getByRole('button', { name: '닫기' }).click();
  await expect(panel(page)).toBeHidden();
  await expect(num).toBeFocused();
  const menuButton = (await page.locator('#bar-menu').boundingBox())!;
  await num.click();
  // A tap on the dim backdrop, outside the panel, closes it without pressing what is under it (메뉴 in the bar, v32).
  await page.mouse.click(menuButton.x + menuButton.width / 2, menuButton.y + menuButton.height / 2);
  await expect(panel(page)).toBeHidden();
  await expect(num).toBeFocused();
  await expect(page.locator('#menu')).toBeHidden();
  // From the keyboard: Enter opens it, Tab stays inside, Escape gives focus back.
  await num.press('Enter');
  await expect(panel(page)).toBeVisible();
  await focusStaysIn(page, 'shot-panel');
  await page.keyboard.press('Escape');
  await expect(num).toBeFocused();
  await expect(count(page, 'putts')).toHaveText('1');
});

test('picks which shot to detail: the last first, the detailed ones marked, the same chip clears it, and from 0 a chip counts the first', async ({ page }) => {
  await open(page);
  const num = numberOf(page, 'putts');
  await num.click();
  await expect(page.locator('#sp-shot')).toHaveText('고르면 1타가 더해져요');
  await panelChip(page, '짧게').click();
  await expect(count(page, 'putts')).toHaveText('1');
  await expect(page.locator('#sp-shot')).toHaveText('1번째 퍼트');
  await expect(panelChip(page, '짧게')).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape');

  await tap(page, 'putts');
  await num.click();
  await expect(page.locator('#sp-shot')).toHaveText('2번째 퍼트');
  await expect(panel(page).locator('#sp-shots button')).toHaveText(['1', '2']);
  await expect(panelShot(page, 1)).toHaveAttribute('aria-pressed', 'true');
  await expect(panelShot(page, 0)).toHaveClass(/tagged/);
  await expect(panelShot(page, 0)).toHaveAccessibleName('1번째 퍼트, 짧게');
  await expect(panelShot(page, 1)).not.toHaveClass(/tagged/);
  await panelChip(page, '들어감').click();
  await expect(panelShot(page, 1)).toHaveClass(/tagged/);
  await panelShot(page, 0).click();
  await expect(page.locator('#sp-shot')).toHaveText('1번째 퍼트');
  await expect(panelChip(page, '짧게')).toHaveAttribute('aria-pressed', 'true');
  await expect(panelChip(page, '들어감')).toHaveAttribute('aria-pressed', 'false');
  // The same chip again clears it; the count stays.
  await panelChip(page, '짧게').click();
  await expect(panelChip(page, '짧게')).toHaveAttribute('aria-pressed', 'false');
  await expect(count(page, 'putts')).toHaveText('2');
  expect((await stored(page)).holes[0].tags).toEqual({ putts: [null, 'in'] });
  await page.keyboard.press('Escape');
  await expect(num).toHaveAccessibleName('퍼터 샷 세부 1개');
  // Minus takes the last shot away with its detail.
  await page.getByRole('button', { name: '퍼터 하나 빼기' }).click();
  await expect(num).not.toHaveClass(/tagged/);
  expect((await stored(page)).holes[0].tags).toBeUndefined();
});

test('an OB chip for a drive adds the OB penalty once, and clearing it takes it back', async ({ page }) => {
  await open(page);
  await tap(page, 'driver');
  await numberOf(page, 'driver').click();
  await panelChip(page, '좌 OB').click();
  await expect(page.locator('#stake-ob .pen-count')).toHaveText('1');
  await expect(page.locator('#hole-strokes')).toHaveText('2');
  await panelChip(page, '우 OB').click();
  await expect(page.locator('#stake-ob .pen-count')).toHaveText('1');
  await expect(panelChip(page, '좌 OB')).toHaveAttribute('aria-pressed', 'false');
  await panelChip(page, '우 OB').click();
  await expect(page.locator('#stake-ob .pen-count')).toHaveClass(/zero/);
  await expect(page.locator('#hole-strokes')).toHaveText('1');
  // On a par 3 the tee shot's target reads 온그린, as on the 상세 pad.
  await page.keyboard.press('Escape');
  for (let i = 0; i < 3; i++) await page.locator('#next-hole').click();
  await expect(page.locator('#hole-par')).toHaveText('Par 3');
  await numberOf(page, 'driver').click();
  await expect(page.getByRole('dialog', { name: '티샷 고르면 1타가 더해져요' })).toBeVisible();
  await expect(panel(page).locator('#sp-chips button').nth(1)).toHaveText('온그린');
});

test('shows the details of a round saved by the live site in each club’s panel, and keeps them', async ({ page }) => {
  // As the live site saves it: no hazard field, details on drives, approaches and putts, and an OB added by a tag.
  const holes = Array.from({ length: 18 }, () => ({ par: 4, driver: 0, approach: 0, putts: 0, ob: 0, mulligan: 0 })) as Record<string, unknown>[];
  holes[0] = { par: 4, driver: 1, approach: 2, putts: 2, ob: 0, mulligan: 0, tags: { driver: ['fairway'], approach: ['short', 'green'], putts: ['long', 'in'] } };
  holes[1] = { par: 4, driver: 2, approach: 1, putts: 1, ob: 1, mulligan: 0, tags: { driver: ['ob-right', 'left'], approach: ['bunker'], putts: ['in'] }, obByTag: 1 };
  const value = JSON.stringify({ version: 1, date: '2026-11-19', current: 0, holes, lastEdited: Date.now(), course: { id: 'everis', name: '에버리스 골프리조트', front: '새별', back: '레이크' } });
  await page.goto('/');
  await page.evaluate(([key, v]) => localStorage.setItem(key, v), [STORAGE_KEY, value]);
  await page.reload();
  await expect(page.locator('#picker')).toBeHidden();
  await expect(page.locator('#notice')).toBeHidden();
  for (const key of ['driver', 'approach', 'putts']) await expect(numberOf(page, key)).toHaveClass(/tagged/);
  await numberOf(page, 'putts').click();
  await expect(page.locator('#sp-shot')).toHaveText('2번째 퍼트');
  await expect(panelChip(page, '들어감')).toHaveAttribute('aria-pressed', 'true');
  await panelShot(page, 0).click();
  await expect(panelChip(page, '길게')).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape');
  await numberOf(page, 'approach').click();
  await expect(panelChip(page, '온그린')).toHaveAttribute('aria-pressed', 'true');
  await panelShot(page, 0).click();
  await expect(panelChip(page, '짧게')).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape');
  // The next tap saves the round again with every detail kept, and nothing is set aside.
  await tap(page, 'putts');
  await expect(count(page, 'putts')).toHaveText('3');
  const saved = (await stored(page)).holes;
  expect(saved[0].tags).toEqual({ driver: ['fairway'], approach: ['short', 'green'], putts: ['long', 'in'] });
  expect(saved[1]).toMatchObject({ ob: 1, obByTag: 1, tags: { driver: ['ob-right', 'left'], approach: ['bunker'], putts: ['in'] } });
  expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('fairway-note:corrupt:')))).toEqual([]);
  // The live site's approach 벙커 has no chip now (상세's 벙커 counts it), but a shot that has it shows it, to clear.
  await next(page).click();
  await numberOf(page, 'approach').click();
  await expect(panelChip(page, '벙커')).toHaveAttribute('aria-pressed', 'true');
  await panelChip(page, '벙커').click();
  await expect(panelChip(page, '벙커')).toBeHidden();
  await expect(panel(page).locator('#sp-chips button:visible')).toHaveText(PANEL_CHIPS.approach);
  await page.keyboard.press('Escape');
  expect((await stored(page)).holes[1].tags).toEqual({ driver: ['ob-right', 'left'], putts: ['in'] });
});

test('큰 글씨 keeps every chip of the panel whole and inside it at 360px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await open(page);
  await menu(page);
  await page.getByRole('switch', { name: /큰 글씨/ }).click();
  await closeMenu(page);
  for (const key of ['driver', 'approach', 'putts']) {
    await tap(page, key, 2);
    await numberOf(page, key).click();
    await expect(panel(page)).toBeVisible();
    // Each label's text box stays inside its button (the buttons' touch areas reach past them, so scroll sizes say nothing).
    // The title's help line (v28) shows only on 세컨's and 어프로치's panels.
    const cut = await panel(page).locator('#sp-shots button, #sp-chips button:not([hidden]), .sp-title span:not([hidden])').evaluateAll((list) => list.filter((b) => {
      const range = document.createRange();
      range.selectNodeContents(b);
      const text = range.getBoundingClientRect();
      const box = b.getBoundingClientRect();
      return text.width === 0 || text.left < box.left - 0.5 || text.right > box.right + 0.5 || text.top < box.top - 0.5 || text.bottom > box.bottom + 0.5;
    }).map((b) => b.textContent));
    expect(cut, key).toEqual([]);
    expect(await panel(page).evaluate((el) => el.scrollWidth - el.clientWidth), key).toBe(0);
    expect(await sideScroll(page), key).toBe(0);
    await page.keyboard.press('Escape');
  }
});

for (const [width, height] of [[360, 640], [375, 667], [390, 844]]) {
  test.describe(`club detail panel on a ${width}×${height} phone`, () => {
    test.use({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

    test('lines its edges up with the card’s inner edges, sets its chips on a grid of 48px targets, and never scrolls sideways', async ({ page }) => {
      await open(page);
      // The card's inner edges: the sheet's content box, measured at rest.
      const inner = await page.locator('#sheet').evaluate((el) => {
        const r = el.getBoundingClientRect();
        const s = getComputedStyle(el);
        return { left: r.left + parseFloat(s.borderLeftWidth) + parseFloat(s.paddingLeft), right: r.right - parseFloat(s.borderRightWidth) - parseFloat(s.paddingRight) };
      });
      for (const key of ['driver', 'approach', 'putts']) {
        for (const shots of [1, 2]) {
          await page.locator(`.club-${key} .plus`).tap();
          await expect(count(page, key)).toHaveText(String(shots));
          await numberOf(page, key).tap();
          await expect(panel(page)).toBeVisible();
          await expect(panel(page).locator('#sp-shots')).toBeVisible({ visible: shots > 1 });
          await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'));
          const geo = await panel(page).evaluate((el) => {
            const box = (e: Element) => {
              const r = e.getBoundingClientRect();
              // A target grows by an invisible ::after touch area where it has one.
              const a = getComputedStyle(e, '::after');
              const grow = (v: string) => (a.content !== 'none' && a.position === 'absolute' ? Math.max(0, -parseFloat(v) || 0) : 0);
              return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width + grow(a.left) + grow(a.right), h: r.height + grow(a.top) + grow(a.bottom) };
            };
            return {
              panel: box(el),
              overflow: el.scrollWidth - el.clientWidth,
              chips: [...el.querySelectorAll('#sp-chips button')].filter((b) => b.getClientRects().length).map(box),
              targets: [...el.querySelectorAll('button')].filter((b) => b.getClientRects().length).map(box),
            };
          });
          const where = `${key} with ${shots} at ${width}×${height}`;
          expect(Math.abs(geo.panel.l - inner.left), where).toBeLessThanOrEqual(1);
          expect(Math.abs(geo.panel.r - inner.right), where).toBeLessThanOrEqual(1);
          expect(geo.panel.t, where).toBeGreaterThanOrEqual(0);
          // It ends above the tab bar, never cutting through the tab names.
          const bar = (await page.locator('#views').boundingBox())!;
          expect(geo.panel.b, where).toBeLessThanOrEqual(bar.y - 7.5);
          expect(geo.overflow, where).toBe(0);
          expect(await sideScroll(page), where).toBe(0);
          // The chips sit on one grid: rows share their top and height, every row runs from the same left edge to
          // the same right edge, three-across columns line up from row to row, and the grid is centred in the panel.
          const rows: (typeof geo.chips)[] = [];
          for (const chip of geo.chips) {
            const row = rows.find((r) => Math.abs(r[0].t - chip.t) < 0.5);
            if (row) row.push(chip);
            else rows.push([chip]);
          }
          const left = rows[0][0].l;
          const right = rows[0][rows[0].length - 1].r;
          const thirds = rows.filter((r) => r.length === 3);
          for (const row of rows) {
            expect([2, 3], where).toContain(row.length);
            expect(Math.abs(row[0].l - left), where).toBeLessThanOrEqual(0.5);
            expect(Math.abs(row[row.length - 1].r - right), where).toBeLessThanOrEqual(0.5);
            for (const chip of row) expect(Math.abs(chip.b - chip.t - (row[0].b - row[0].t)), where).toBeLessThanOrEqual(0.5);
          }
          for (const row of thirds) row.forEach((chip, k) => expect(Math.abs(chip.l - thirds[0][k].l), where).toBeLessThanOrEqual(0.5));
          const gap = rows[1][0].t - rows[0][0].b;
          expect(Math.abs(rows[0][1].l - rows[0][0].r - gap), where).toBeLessThanOrEqual(0.5);
          expect(Math.abs(left - geo.panel.l - (geo.panel.r - right)), where).toBeLessThanOrEqual(0.5);
          for (const target of geo.targets) expect(Math.min(target.w, target.h), where).toBeGreaterThanOrEqual(48);
          await panel(page).getByRole('button', { name: '닫기' }).tap();
          await expect(panel(page)).toBeHidden();
        }
      }
      // A plus is still one tap with the details on.
      await page.locator('.club-putts .plus').tap();
      await expect(count(page, 'putts')).toHaveText('3');
      await expect(panel(page)).toBeHidden();
    });
  });
}

/* ---------- 말로 입력 (v21; v39: the card's 음성 tab, opened in place of the capsules) ---------- */

/** Turns the menu's 말로 입력 switch on (v39: still kept in the prefs key, though 음성 needs it no more). */
async function voiceOn(page: Page) {
  await menu(page);
  await page.locator('#mi-voice').click();
  await expect(page.locator('#mi-voice')).toHaveAttribute('aria-checked', 'true');
  await closeMenu(page);
}

/** The 음성 tab opens 말로 입력 in the card, its field focused. */
async function openVoice(page: Page) {
  await page.locator('#mode-voice').click();
  await expect(page.locator('#voice')).toBeVisible();
  await expect(page.locator('#vc-line')).toBeFocused();
}

/** Opens 말로 입력 from the 음성 tab, writes the line as the keyboard's dictation would, and presses its 완료 (Enter). */
async function say(page: Page, line: string) {
  await openVoice(page);
  await page.locator('#vc-line').fill(line);
  await page.locator('#vc-line').press('Enter');
}

const prefsOf = (page: Page) => page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? '{}') as Record<string, unknown>, PREFS_KEY);
/** The id of what has the focus, '' for the page itself. */
const focusedId = (page: Page) => page.evaluate(() => (document.activeElement && document.activeElement !== document.body ? document.activeElement.id || document.activeElement.tagName : ''));

// v39 (the user: "기본/상세/음성 으로 구성", "메뉴의 '말로 입력' 켜기 설정은 필요 없어짐"): 음성 is a tab of the card from the
// start; v21–v38's opt-in button beside 다음 홀 is gone with 다음 홀.
test('음성 is the card’s third tab from the start: 말로 입력 shows nowhere until it is chosen, and nothing about it is saved', async ({ page }) => {
  await open(page);
  const voiceTab = page.locator('#mode-voice');
  await expect(voiceTab).toBeVisible();
  await expect(voiceTab).toHaveText('음성');
  await expect(voiceTab).toHaveAttribute('aria-controls', 'voice');
  await expect(page.locator('#voice')).toBeHidden();
  await expect(page.locator('#voice-open')).toBeHidden();
  await expect(page.locator('#go-next')).toBeHidden();
  await menu(page);
  await expect(page.getByRole('switch', { name: /말로 입력/ })).toHaveAttribute('aria-checked', 'false');
  await closeMenu(page);
  expect((await prefsOf(page)).voice).toBeUndefined();
});

test('음성 shows 말로 입력 in the card in place of the capsules, no sheet over the screen; Escape, 기본 or 상세 put them back', async ({ page }) => {
  await open(page);
  const voice = page.locator('#voice');
  await openVoice(page);
  // In the card, not modal: no backdrop, no title or 닫기 of its own, and the island stays as it is.
  expect(await voice.evaluate((d) => ({ inCard: d.closest('#sheet') !== null, modal: d.matches(':modal') }))).toEqual({ inCard: true, modal: false });
  await expect(page.locator('#vc-close')).toBeHidden();
  await expect(page.locator('#vc-title')).toBeHidden();
  for (const part of ['#clubs', '#detail', '#pens']) await expect(page.locator(part)).toBeHidden();
  await atRest(page);
  expect(await page.locator('#views .bar').evaluate((el) => getComputedStyle(el).opacity)).toBe('1');
  // 음성 reads as the chosen tab: white with the lime underline, 기본 soft with none.
  // No underline: the ::before hidden, or not there at all (content none) once the tab is not pressed.
  const underline = (selector: string) => page.locator(selector).evaluate((el) => { const b = getComputedStyle(el, '::before'); return [getComputedStyle(el).color, b.content === 'none' || b.content === 'normal' ? 'none' : b.display]; });
  expect(await underline('#mode-voice')).toEqual(['rgb(244, 247, 240)', 'block']);
  expect(await underline('.sheet .mode[data-mode="basic"]')).toEqual(['rgba(244, 247, 240, 0.66)', 'none']);
  // Escape puts the capsules back, in the mode it left.
  await page.keyboard.press('Escape');
  await expect(voice).toBeHidden();
  await expect(page.locator('#clubs')).toBeVisible();
  await expect(page.locator('#entry')).toHaveAttribute('data-mode', 'basic');
  expect(await focusedId(page)).not.toBe('mode-voice');
  // 상세 from 음성: 상세's rows; 기본 from 음성: 기본's.
  await openVoice(page);
  await modeTab(page, '상세').click();
  await expect(voice).toBeHidden();
  await expect(page.locator('#entry')).toHaveAttribute('data-mode', 'detail');
  await expect(page.locator('#detail')).toBeVisible();
  await openVoice(page);
  await expect(page.locator('#detail')).toBeHidden();
  await modeTab(page, '기본').click();
  await expect(voice).toBeHidden();
  await expect(page.locator('#entry')).toHaveAttribute('data-mode', 'basic');
  await expect(page.locator('#clubs')).toBeVisible();
});

test('the menu’s 말로 입력 switch is still remembered, after a reload too, and forgotten when turned off', async ({ page }) => {
  await open(page);
  await voiceOn(page);
  await expect(page.locator('#announce')).toHaveText('말로 입력을 켰어요. 기록 카드의 음성 탭에 있어요');
  expect((await prefsOf(page)).voice).toBe(true);
  await page.reload();
  await menu(page);
  await expect(page.locator('#mi-voice')).toHaveAttribute('aria-checked', 'true');
  await page.locator('#mi-voice').click();
  await expect(page.locator('#mi-voice')).toHaveAttribute('aria-checked', 'false');
  await closeMenu(page);
  expect((await prefsOf(page)).voice).toBeUndefined();
  // Either way 기록 shows no button of its own: 음성 is the way in.
  await expect(page.locator('#voice-open')).toBeHidden();
  await expect(page.locator('#mode-voice')).toBeVisible();
});

test('a spoken line sets the counts as taps do, 되돌리기 names what was set, and takes the whole line back', async ({ page }) => {
  await open(page);
  await say(page, '드라이버 하나 아이언 둘 퍼터 두 번');
  await expect(page.locator('#voice')).toBeHidden();
  await expect(count(page, 'driver')).toHaveText('1');
  await expect(count(page, 'approach')).toHaveText('2');
  await expect(count(page, 'putts')).toHaveText('2');
  await expect(page.locator('#hole-strokes')).toHaveText('5');
  await expect(page.locator('#hole-name')).toHaveText('+1');
  // v51: the hole beside the arrow for a line of more than one count, and all of them in its name.
  await expect(page.locator('#undo-said')).toHaveText('1번 홀');
  await expect(page.locator('#undo')).toHaveAccessibleName(`1번 홀 ${LABEL.driver} 1 · ${LABEL.approach} 2 · ${LABEL.putts} 2 되돌리기`);
  await expect(page.locator('#announce')).toHaveText(`1번 홀 ${LABEL.driver} 1, ${LABEL.approach} 2, ${LABEL.putts} 2, 5타`);
  // v39: the focus is let go, not given back to the 음성 tab, which showed a focus ring over the capsules (the user's report).
  expect(await focusedId(page)).toBe('');
  expect((await stored(page)).holes[0]).toMatchObject({ driver: 1, approach: 2, putts: 2 });
  await page.locator('#undo').click();
  await expect(count(page, 'driver')).toHaveText('0');
  await expect(count(page, 'approach')).toHaveText('0');
  await expect(count(page, 'putts')).toHaveText('0');
  expect((await stored(page)).holes[0]).toMatchObject({ driver: 0, approach: 0, putts: 0 });
  // Said again, the scorecard reads it as it reads taps.
  await say(page, '드라이버 하나 아이언 둘 퍼터 둘');
  await showCard(page);
  await expect(page.locator('#sum-strokes')).toHaveText('5');
  await expect(page.locator('#sum-putts')).toHaveText('2');
});

test('a line that ends with 다음 홀 records the hole and moves on, and one 되돌리기 brings back both', async ({ page }) => {
  await open(page);
  await say(page, '드라이버 하나 아이언 하나 퍼터 둘 다음 홀');
  await expect(page.locator('#hole-title')).toHaveText('2번 홀');
  await expect(page.locator('#undo-said')).toHaveText('1번 홀');
  await expect(page.locator('#undo')).toHaveAccessibleName(`1번 홀 ${LABEL.driver} 1 · ${LABEL.approach} 1 · ${LABEL.putts} 2 되돌리기`);
  await expect(count(page, 'putts')).toHaveText('0');
  expect((await stored(page)).holes[0]).toMatchObject({ driver: 1, approach: 1, putts: 2 });
  await page.locator('#undo').click();
  await expect(page.locator('#hole-title')).toHaveText('1번 홀');
  await expect(count(page, 'putts')).toHaveText('0');
  const back = await stored(page);
  expect(back.current).toBe(0);
  expect(back.holes[0]).toMatchObject({ driver: 0, approach: 0, putts: 0 });
});

// v39 (the user's call): 상세 has no 빼기 (v21–v38 named the last penalty and took it off); 되돌리기 takes back the
// last change, a tap's one penalty or a spoken line's whole line, and a long press sets the count.
test('되돌리기 takes back the last penalty tap alone, or a spoken line’s penalties together; a long press takes off the rest (v39)', async ({ page }) => {
  await open(page);
  // 상세 with its one-time tip put away: on a smaller phone it covers 퍼터, tapped below.
  await detailMode(page);
  // Two taps: OB, then 해저드. 되돌리기 takes back the 해저드 only.
  await tap(page, 'ob');
  await tap(page, 'hazard');
  await expect(page.locator('#pen-undo')).toBeHidden();
  await page.getByRole('button', { name: '되돌리기' }).click();
  await expect(page.locator('#stake-hazard .pen-count')).toHaveClass(/zero/);
  await expect(page.locator('#stake-ob .pen-count')).toHaveText('1');
  // The OB is taken off by a long press and 0.
  await longPressPen(page, 'ob');
  await page.getByRole('button', { name: '0번', exact: true }).click();
  await expect(page.locator('#stake-ob .pen-count')).toHaveClass(/zero/);
  expect((await stored(page)).holes[0]).toMatchObject({ ob: 0, hazard: 0 });
  // One spoken line on the next hole: OB and 해저드, and one 되돌리기 takes both back.
  await tap(page, 'putts');
  await next(page).click();
  await say(page, 'OB 해저드');
  await expect(page.locator('#stake-ob .pen-count')).toHaveText('1');
  await expect(page.locator('#stake-hazard .pen-count')).toHaveText('1');
  await expect(page.locator('#pen-undo')).toBeHidden();
  await page.getByRole('button', { name: '되돌리기' }).click();
  await expect(page.locator('#stake-ob .pen-count')).toHaveClass(/zero/);
  await expect(page.locator('#stake-hazard .pen-count')).toHaveClass(/zero/);
  expect((await stored(page)).holes[1]).toMatchObject({ ob: 0, hazard: 0 });
});

test('OB, 해저드 and 벙커 add one each as their buttons do, a club said alone adds one, and 7번 홀 jumps there', async ({ page }) => {
  await open(page);
  await say(page, '드라이버');
  await expect(count(page, 'driver')).toHaveText('1');
  await expect(page.locator('#undo-said')).toHaveText(`${LABEL.driver} +1`);
  await say(page, 'OB 해저드');
  await expect(page.locator('#stake-ob .pen-count')).toHaveText('1');
  await expect(page.locator('#stake-hazard .pen-count')).toHaveText('1');
  await expect(page.locator('#undo')).toHaveAccessibleName('1번 홀 OB +1 · 해저드 +1 되돌리기');
  // In 상세 (v39: no 빼기 there) a long press on 해저드 and 0 takes it off; the OB stays.
  await modeTab(page, '상세').click();
  await longPressPen(page, 'hazard');
  await page.getByRole('button', { name: '0번', exact: true }).click();
  await expect(page.locator('#stake-hazard .pen-count')).toHaveClass(/zero/);
  await expect(page.locator('#stake-ob .pen-count')).toHaveText('1');
  await say(page, '해저드');
  await say(page, '벙커에 빠졌어요');
  await expect(page.locator('#stake-bunker .pen-count')).toHaveText('1');
  // A bunker is noted only: one drive and two penalty strokes.
  await expect(page.locator('#hole-strokes')).toHaveText('3');
  await say(page, '7번 홀');
  await expect(page.locator('#voice')).toBeHidden();
  await expect(page.locator('#hole-title')).toHaveText('7번 홀');
});

test('a line it cannot read says why, changes nothing, and stays to be said again', async ({ page }) => {
  await open(page);
  await tap(page, 'putts');
  const before = await stored(page);
  await say(page, '버디');
  const error = page.locator('#vc-error');
  await expect(error).toHaveText('‘버디’는 알아듣지 못했어요. 바꾼 것은 없어요.');
  await expect(error).toHaveAttribute('role', 'alert');
  await expect(page.locator('#voice')).toBeVisible();
  await expect(page.locator('#vc-line')).toHaveValue('버디');
  await expect(page.locator('#vc-line')).toHaveAttribute('aria-invalid', 'true');
  expect(await stored(page)).toEqual(before);
  // A new line clears the message; one that says something did not happen changes nothing either.
  await page.locator('#vc-line').fill('OB 안 났어');
  await expect(error).toBeHidden();
  await page.locator('#vc-line').press('Enter');
  await expect(error).toHaveText('‘안’처럼 아니라는 말이 있어 바꾸지 않았어요.');
  expect(await stored(page)).toEqual(before);
  // 기본 (v39: in place of 닫기) drops the line: 음성 opens empty next time. Escape closes it too.
  await modeTab(page, '기본').click();
  await expect(page.locator('#voice')).toBeHidden();
  await openVoice(page);
  await expect(page.locator('#vc-line')).toHaveValue('');
  await expect(error).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(page.locator('#voice')).toBeHidden();
  await expect(count(page, 'putts')).toHaveText('1');
});

test('되돌리기 said in 음성 takes back the change 되돌리기 offers, which waits however long 음성 stays open (v51)', async ({ page }) => {
  await page.clock.install();
  await open(page);
  const go = page.locator('#undo');
  await tap(page, 'driver');
  await expect(go).toBeVisible();
  // Open a while: its 되돌리기 is still there to be said.
  await openVoice(page);
  await page.clock.fastForward(6000);
  await page.locator('#vc-line').fill('되돌리기');
  await page.locator('#vc-line').press('Enter');
  await expect(page.locator('#voice')).toBeHidden();
  await expect(count(page, 'driver')).toHaveText('0');
  await expect(go).toBeHidden();
  await say(page, '되돌리기');
  await expect(page.locator('#vc-error')).toHaveText('되돌릴 것이 없어요.');
  await page.keyboard.press('Escape');
  // Closed with nothing applied, it stays too: no time runs out (v51), only the next input or a hole move ends it.
  await tap(page, 'putts');
  await openVoice(page);
  await page.clock.fastForward(6000);
  await page.keyboard.press('Escape');
  await page.clock.fastForward(10_000);
  await expect(go).toHaveAccessibleName('1번 홀 퍼터 +1 되돌리기');
});

test('말로 입력 sends nothing, asks for no microphone or speech service, and keeps no line it read', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if ((url.hostname !== '127.0.0.1' && url.hostname !== 'localhost') || request.method() !== 'GET' || request.postData()) requests.push(request.url());
  });
  // Any use of the microphone, the browser's speech recognition or a permission prompt is counted here.
  await page.addInitScript(() => {
    const w = window as unknown as Record<string, unknown>;
    w.__voiceCalls = 0;
    const counted = () => { w.__voiceCalls = (w.__voiceCalls as number) + 1; };
    class Listening { constructor() { counted(); } start() {} stop() {} abort() {} addEventListener() {} }
    w.SpeechRecognition = Listening;
    w.webkitSpeechRecognition = Listening;
    if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = async () => { counted(); throw new Error('no microphone here'); };
    if (navigator.permissions) {
      const query = navigator.permissions.query.bind(navigator.permissions);
      navigator.permissions.query = (d) => { counted(); return query(d); };
    }
  });
  await open(page);
  await voiceOn(page);
  await say(page, '드라이버 하나 아이언 둘 퍼터 둘');
  await expect(count(page, 'putts')).toHaveText('2');
  await say(page, '버디 했어요');
  await expect(page.locator('#vc-error')).toBeVisible();
  await page.keyboard.press('Escape');
  // A plain text field the keyboard can dictate into, not a search field, and not one the browser remembers.
  const field = page.locator('#vc-line');
  await expect(field).toHaveAttribute('type', 'text');
  await expect(field).toHaveAttribute('enterkeyhint', 'done');
  await expect(field).toHaveAttribute('autocomplete', 'off');
  expect(await page.evaluate(() => (window as unknown as { __voiceCalls: number }).__voiceCalls)).toBe(0);
  expect(requests).toEqual([]);
  expect(await page.evaluate(() => ({ keys: Object.keys(localStorage).sort(), sessionStorage: sessionStorage.length, cookies: document.cookie })))
    .toEqual({ keys: [PREFS_KEY, STORAGE_KEY].sort(), sessionStorage: 0, cookies: '' });
  expect(await page.evaluate(async () => (await indexedDB.databases()).length)).toBe(0);
  // Only the counts the line set are kept, never its words; the prefs key holds the switch.
  const kept = await page.evaluate(() => Object.values(localStorage).join('\n'));
  for (const word of ['하나', '버디', '아이언']) expect(kept).not.toContain(word);
  expect(await prefsOf(page)).toMatchObject({ voice: true });
});

for (const [width, height] of [[360, 640], [375, 667], [390, 844]]) {
  test.describe(`말로 입력 lined up on a ${width}×${height} phone`, () => {
    test.use({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

    // v39: in the card, under its tabs, on the card's 16px padding; the card keeps its foot and does not scroll.
    test('음성 lays 말로 입력 on the card’s padding under its tabs, the card standing where it stood, its 되돌리기 over no button', async ({ page }) => {
      await open(page);
      for (const mode of ['기본', '상세'] as const) {
        await modeTab(page, mode).click();
        await settled(page);
        const before = await spanOf(page, '#sheet');
        await openVoice(page);
        await settled(page);
        const card = await spanOf(page, '#sheet');
        const tabs = await spanOf(page, '.sheet .modes');
        const sheet = await spanOf(page, '#voice');
        within1px(card.y + card.height, before.y + before.height, `${mode}: the card's foot stays`);
        within1px(sheet.x - card.x, 16, `${mode}: 말로 입력, left padding`);
        within1px(endOf(card) - endOf(sheet), 16, `${mode}: 말로 입력, right padding`);
        expect(sheet.y, `${mode}: under the tabs`).toBeGreaterThanOrEqual(tabs.y + tabs.height);
        expect(sheet.y + sheet.height, `${mode}: inside the card`).toBeLessThanOrEqual(card.y + card.height);
        const field = await spanOf(page, '.vc-field');
        within1px(field.x, sheet.x, `${mode}: field, left edge`);
        within1px(endOf(field), endOf(sheet), `${mode}: field, right edge`);
        within1px(field.height, 52, `${mode}: field height`);
        // 입력 sits 4px inside the field all round, so the two curves share a centre.
        const enter = await spanOf(page, '#vc-go');
        within1px(enter.height, 44, `${mode}: 입력 height`);
        within1px(endOf(field) - endOf(enter), 4, `${mode}: 입력, right inset`);
        within1px(enter.y - field.y, 4, `${mode}: 입력, top inset`);
        for (const id of ['#vc-help', '#vc-example', '#vc-privacy']) within1px((await spanOf(page, id)).x, field.x, `${mode}: ${id} on the field edge`);
        within1px(endOf(card) - endOf(await spanOf(page, '#vc-privacy')), 16, `${mode}: privacy note, right padding`);
        expect(await page.locator('#sheet').evaluate((el) => el.scrollHeight - el.clientHeight), `${mode}: the card does not scroll`).toBeLessThanOrEqual(1);
        // A line it cannot read: the message under the field on its edge, all of it in the card, still no scrolling.
        await page.locator('#vc-line').fill('버디');
        await page.locator('#vc-line').press('Enter');
        const error = await spanOf(page, '#vc-error');
        within1px(error.x, field.x, `${mode}: message on the field edge`);
        const grown = await spanOf(page, '#sheet');
        expect(error.y + error.height, `${mode}: message in the card`).toBeLessThanOrEqual(grown.y + grown.height);
        within1px(grown.y + grown.height, before.y + before.height, `${mode}: the card's foot stays with the message`);
        expect(await page.locator('#sheet').evaluate((el) => el.scrollHeight - el.clientHeight), `${mode}: no scrolling with the message`).toBeLessThanOrEqual(1);
        expect(await sideScroll(page)).toBe(0);
        await page.keyboard.press('Escape');
        await expect(page.locator('#voice')).toBeHidden();
      }

      // A long line's 되돌리기 (v51): where a tap's shows (the tab row's right end) and as tall, its few words whole (the
      // line's hole, for more than one count) and the whole line in its name, clear of every control on 기록.
      await modeTab(page, '기본').click();
      await tap(page, 'putts');
      await settled(page);
      const tapUndo = await spanOf(page, '#undo');
      await say(page, '드라이버 둘 아이언 셋 퍼터 둘 OB 하나 해저드 하나 다음 홀');
      await expect(page.locator('#hole-title')).toHaveText('2번 홀');
      await expect(page.locator('#undo')).toHaveAccessibleName(`1번 홀 ${LABEL.driver} 2 · ${LABEL.approach} 3 · ${LABEL.putts} 2 · OB 1 · 해저드 1 되돌리기`);
      await expect(page.locator('#undo-said')).toHaveText('1번 홀');
      await settled(page);
      const undo = await spanOf(page, '#undo');
      within1px(undo.height, tapUndo.height, '되돌리기 as tall as a tap’s');
      within1px(undo.y, tapUndo.y, '되돌리기 where a tap’s shows');
      within1px(endOf(undo), endOf(tapUndo), '되돌리기 ends where a tap’s does');
      expect(await page.locator('#undo-said').evaluate((el) => el.scrollWidth - el.clientWidth), '되돌리기 words cut').toBeLessThanOrEqual(0);
      for (const control of await page.locator('#entry button:not(#undo), .home-link').all()) {
        if (!(await control.isVisible())) continue;
        const b = (await control.boundingBox())!;
        const apart = b.x + b.width <= undo.x + 0.5 || endOf(undo) <= b.x + 0.5 || b.y + b.height <= undo.y + 0.5 || undo.y + undo.height <= b.y + 0.5;
        expect(apart, await control.getAttribute('aria-label') ?? (await control.textContent()) ?? '').toBe(true);
      }
      expect(await sideScroll(page)).toBe(0);
    });
  });
}

/* ---------- v23: 스코어카드, 라운드 요약, 지난 라운드 and 코스 선택 polished (기록 itself is left to its own round) ---------- */

/** A box's edges, its content edges (less border and padding) and its bottom padding. */
const edgesOf = (page: Page, selector: string) => page.locator(selector).first().evaluate((el) => {
  const r = el.getBoundingClientRect();
  const s = getComputedStyle(el);
  return {
    left: r.left, right: r.right, top: r.top, bottom: r.bottom,
    inLeft: r.left + parseFloat(s.borderLeftWidth) + parseFloat(s.paddingLeft),
    inRight: r.right - parseFloat(s.borderRightWidth) - parseFloat(s.paddingRight),
    padBottom: parseFloat(s.paddingBottom),
  };
});
/** How many lines the text of `selector` (one font size) takes: the distinct tops of its line boxes. */
const linesOf = (page: Page, selector: string) => page.locator(selector).first().evaluate((el) => {
  const range = document.createRange();
  range.selectNodeContents(el);
  return new Set([...range.getClientRects()].filter((r) => r.width > 0).map((r) => Math.round(r.top))).size;
});
/** Whether each matching element is one line tall: less than one and a half times its line height. */
const oneLine = (page: Page, selector: string) => page.locator(selector).evaluateAll((list) => list.map((el) => {
  const s = getComputedStyle(el);
  const line = s.lineHeight === 'normal' ? parseFloat(s.fontSize) * 1.2 : parseFloat(s.lineHeight);
  return el.getBoundingClientRect().height < line * 1.5;
}));
/** Every visible element with text of its own whose computed weight is not one of the three: 400, 600 or 800. */
const offWeights = (page: Page) => page.evaluate(() => [...document.body.querySelectorAll('*')].filter((el) => {
  if (!(el instanceof HTMLElement) || !el.getClientRects().length) return false;
  if (![...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim())) return false;
  const s = getComputedStyle(el);
  return s.visibility !== 'hidden' && !['400', '600', '800'].includes(s.fontWeight);
}).map((el) => `${el.tagName.toLowerCase()}.${el.className} "${el.textContent!.trim().slice(0, 24)}" ${getComputedStyle(el).fontWeight}`));
const weightOf = (page: Page, selector: string) => page.locator(selector).first().evaluate((el) => getComputedStyle(el).fontWeight);
/** WCAG contrast between two opaque CSS colours as the page computes them, normalised through a one-pixel canvas. */
const contrastBetween = (page: Page, a: string, b: string) => page.evaluate(([x, y]) => {
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
  const rgb = (css: string) => {
    cv.clearRect(0, 0, 1, 1);
    cv.fillStyle = css;
    cv.fillRect(0, 0, 1, 1);
    return [...cv.getImageData(0, 0, 1, 1).data].slice(0, 3);
  };
  const lum = (c: number[]) => {
    const f = (v: number) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
    return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
  };
  const [p, q] = [lum(rgb(x)), lum(rgb(y))].sort((m, n) => n - m);
  return (p + 0.05) / (q + 0.05);
}, [a, b] as const);
/** The summary test's three holes, with a tee result on each par 4 when `tee` is set. */
const SUMMARY_HOLES = (tee: boolean) => ({
  0: { driver: 1, approach: 1, putts: 2, ...(tee ? { tags: { driver: ['fairway'] } } : {}) },
  1: { driver: 1, approach: 1, putts: 1, ...(tee ? { tags: { driver: ['left'] } } : {}) },
  2: { driver: 1, ob: 1, approach: 3, putts: 2 },
});
/** Writes `holes` into the round on screen and finishes it from 스코어카드, at rest once the summary is up. */
async function summarise(page: Page, holes: Record<number, Record<string, unknown>>) {
  await seed(page, holes as Record<number, Record<string, number>>, 3);
  await showCard(page);
  await page.locator('#finish-round').click();
  await page.getByRole('button', { name: '그대로 마치기' }).click();
  await expect(page.locator('#summary')).toBeVisible();
  await page.locator('#summary').evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)));
}
/** One kept round, 1 October, with holes 1 to `played` finished in 4 or 5 (all par 4), then a reload. */
async function seedKept(page: Page, played: number) {
  await page.evaluate(([key, n]) => {
    const date = '2026-10-01';
    const blank = { par: 4, driver: 0, approach: 0, putts: 0, ob: 0, mulligan: 0 };
    const holes = Array.from({ length: 18 }, (_, h) => (h < n ? { ...blank, driver: 1, approach: 1 + (h % 2), putts: 2 } : blank));
    localStorage.setItem(key, JSON.stringify([{ id: 'seed-kept', endedAt: Date.parse(`${date}T18:00:00`), round: { version: 1, date, current: n, holes } }]));
  }, [HISTORY_KEY, played] as const);
  await page.reload();
}
/**
 * A row of round buttons: each box (v49: a round button's circle) and its glyph's centre, its word under the circle with
 * the button's own bottom, and the content edge the row starts from.
 */
const roundRow = (page: Page, row: string, container: string) => page.evaluate(([r, c]) => {
  const box = document.querySelector(c)!;
  const s = getComputedStyle(box);
  const left = box.getBoundingClientRect().left + parseFloat(s.paddingLeft);
  const buttons = [...document.querySelector(r)!.children].filter((b) => b.getClientRects().length).map((b) => {
    const k = (b.querySelector('.ra-ico') ?? b).getBoundingClientRect();
    const g = b.querySelector('svg')?.getBoundingClientRect();
    const w = b.querySelector('.ra-lbl');
    const wr = w?.getBoundingClientRect();
    return {
      x: k.x, y: k.y, width: k.width, height: k.height, glyph: g ? { x: g.x + g.width / 2, y: g.y + g.height / 2 } : null,
      word: w && wr ? { text: w.textContent, x: wr.x + wr.width / 2, top: wr.top, bottom: wr.bottom, end: b.getBoundingClientRect().bottom } : null,
    };
  });
  return { left, buttons };
}, [row, container] as const);

for (const [width, height] of [[360, 640], [375, 667], [390, 844]]) {
  test.describe(`v23 on a ${width}×${height} phone`, () => {
    test.use({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

    test('스코어카드: each hole’s column is a button as tall as its table, and 파 수정 steps the par in the same columns', async ({ page }) => {
      await open(page);
      await seed(page, SEVEN_HOLES, 5);
      await tab(page, '스코어카드').tap();
      await settled(page);
      const columns = await spansOf(page, '#scorecard button[data-hole]');
      expect(columns).toHaveLength(18);
      const heads = await spansOf(page, '#scorecard button[data-hole] .c-hole');
      const tables = await spansOf(page, '#scorecard .ct');
      columns.forEach((c, k) => {
        const t = tables[k < 9 ? 0 : 1];
        within1px(c.x, heads[k].x, `hole ${k + 1} left`);
        within1px(c.width, heads[k].width, `hole ${k + 1} width`);
        within1px(c.y, t.y, `hole ${k + 1} top`);
        within1px(c.y + c.height, t.y + t.height, `hole ${k + 1} bottom`);
        expect(c.width, `hole ${k + 1} width`).toBeGreaterThanOrEqual(24);
      });
      // No whole-table button and no "홀 고르기" any more.
      await expect(page.locator('#scorecard button[data-nine], #scorecard .nt-go')).toHaveCount(0);
      // v39: the score's ring is the hole ring's twin, a deep opaque disc with a 1.5px lime edge and its soft glow; v30's
      // inset outline stays only as a faint line inside the box (v30–v38: the outline alone, no shadow).
      const halo = await page.locator('#sh-ring').evaluate((el) => {
        const s = getComputedStyle(el);
        return { shadow: s.boxShadow, width: parseFloat(s.outlineWidth), offset: parseFloat(s.outlineOffset), image: s.backgroundImage };
      });
      // v46 (the user: "선이 깔끔하게"): every lime edge is 1px.
      expect(halo.shadow, 'the lime edge').toContain('rgb(196, 224, 79) 0px 0px 0px 1px');
      // v42 (the user's call): the scorecard's ring keeps its lime edge but no glow; v46: only the hole ring glows.
      expect(halo.shadow, 'the edge alone, no glow').toBe('rgb(196, 224, 79) 0px 0px 0px 1px');
      expect(halo.offset, 'any outline drawn inside the box').toBeLessThanOrEqual(-halo.width);
      expect(halo.image, 'deep and opaque').toMatch(/^radial-gradient\((?!.*rgba)/);
      within1px((await spanOf(page, '#sh-ring')).x, tables[0].x, 'ring on the table edge');
      // 파 수정 moves nothing: the same columns, now stepping the par.
      await page.locator('#edit-par').tap();
      await expect(page.locator('#edit-hint')).toBeVisible();
      await settled(page);
      const editing = await spansOf(page, '#scorecard [data-hole]');
      expect(editing).toHaveLength(18);
      editing.forEach((c, k) => {
        for (const key of ['x', 'y', 'width', 'height'] as const) within1px(c[key], columns[k][key], `파 수정 hole ${k + 1} ${key}`);
      });
      const third = page.locator('#scorecard [data-hole="2"]');
      for (const par of ['3', '4', '5']) {
        await third.tap();
        await expect(third.locator('.c-par')).toHaveText(par);
      }
      await expect(page.locator('#card-view')).toBeVisible();
      expect(await sideScroll(page)).toBe(0);
    });

    test('홀 목록 opens with the holes before this one in view, every cell whole, the first on the heading’s edge', async ({ page }) => {
      await open(page);
      for (const k of [0, 4, 8, 13, 17]) {
        await seed(page, {}, k);
        await page.locator('#hole-btn').tap();
        await expect(page.locator('#strip')).toBeVisible();
        await settled(page);
        const where = `hole ${k + 1}`;
        const row = await edgesOf(page, '#strip-row');
        const cur = await spanOf(page, `#strip [data-jump="${k}"]`);
        expect(cur.x, `${where}: this hole whole`).toBeGreaterThanOrEqual(row.left - 0.5);
        expect(endOf(cur), `${where}: this hole whole`).toBeLessThanOrEqual(row.right + 0.5);
        const cells = await spansOf(page, '#strip-row > li > *');
        const atEnd = await page.locator('#strip-row').evaluate((el) => el.scrollLeft >= el.scrollWidth - el.clientWidth - 1);
        // The row's content box starts on the heading's edge; what scrolls under its 16px padding fades out there.
        if (atEnd) within1px(endOf(cells[cells.length - 1]), row.inRight, `${where}: the last cell on the row's content edge`);
        else within1px(cells.find((c) => endOf(c) > row.inLeft + 0.5)!.x, (await spanOf(page, '.strip-head h2')).x, `${where}: the first cell on the heading's edge`);
        expect(await page.locator('#strip-row').evaluate((el) => getComputedStyle(el).maskImage), `${where}: edges fade`).toContain('linear-gradient');
        await page.keyboard.press('Escape');
        await expect(page.locator('#strip')).toBeHidden();
      }
      // Scrolled to its end, the row's last cell ends on its content edge.
      await page.locator('#hole-btn').tap();
      await page.locator('#strip-row').evaluate((el) => el.scrollTo({ left: el.scrollWidth }));
      await settled(page);
      const row = await edgesOf(page, '#strip-row');
      const cells = await spansOf(page, '#strip-row > li > *');
      within1px(endOf(cells[cells.length - 1]), row.inRight, 'the last cell at the end');
    });

    test('라운드 요약 fits whole with its buttons on the bottom edge, one value per tile', async ({ page }) => {
      await open(page);
      for (const tee of [false, true]) {
        await summarise(page, SUMMARY_HOLES(tee));
        const where = tee ? 'with tee results' : 'without tee results';
        const body = page.locator('#summary .sum-body');
        expect(await body.evaluate((el) => el.scrollHeight - el.clientHeight), `${where}: nothing to scroll`).toBeLessThanOrEqual(0);
        // No line over the buttons while nothing scrolls under them.
        expect(await page.locator('#summary .sum-actions').evaluate((el) => getComputedStyle(el, '::before').opacity), where).toBe('0');
        const sheet = await edgesOf(page, '#summary');
        const archive = await spanOf(page, '#sum-archive');
        expect(archive.y + archive.height, `${where}: 보관 on the bottom edge`).toBeLessThanOrEqual(height - sheet.padBottom + 0.5);
        // Tiles in one row share a height, and each value is one line.
        const tiles = await spansOf(page, '#sum-stats > div');
        for (const t of tiles) for (const u of tiles) if (Math.abs(t.y - u.y) < 1) within1px(t.height, u.height, `${where}: tiles in a row`);
        expect(await oneLine(page, '#sum-stats dd'), where).not.toContain(false);
        // 페어웨이 안착 shows once a tee result says something; until then its hint sits once under the tiles.
        if (tee) {
          await expect(page.locator('#sum-stats div', { hasText: '페어웨이 안착' }).locator('dd')).toHaveText('1/2');
          await expect(page.locator('#sum-hint')).toBeHidden();
        } else {
          await expect(page.locator('#sum-stats')).not.toContainText('페어웨이 안착');
          await expect(page.locator('#sum-hint')).toHaveText('상세에서 티샷 방향을 고르면 페어웨이 안착이 보여요.');
        }
        await page.getByRole('button', { name: '요약 닫기' }).click();
        await expect(page.locator('#summary')).toBeHidden();
      }
    });

    test('지난 라운드 열기 reads in the same nine-column tables as 스코어카드, on the page’s edges, with its total in the sum column', async ({ page }) => {
      await open(page);
      await seedKept(page, 5);
      await tab(page, '지난 라운드').tap();
      await pastItems(page).first().tap();
      await expect(page.locator('#past')).toBeVisible();
      await settled(page);
      const tables = await spansOf(page, '#past-scorecard .ct');
      expect(tables).toHaveLength(2);
      const body = await edgesOf(page, '#past .past-body');
      tables.forEach((t, n) => {
        within1px(t.x, body.inLeft, `nine ${n + 1} left`);
        within1px(endOf(t), body.inRight, `nine ${n + 1} right`);
      });
      const columns = await spansOf(page, '#past-scorecard .ct-col');
      expect(columns).toHaveLength(18);
      for (const nine of [columns.slice(0, 9), columns.slice(9)]) for (const c of nine) expect(Math.abs(c.width - nine[0].width)).toBeLessThanOrEqual(0.5);
      const sums = await spansOf(page, '#past-scorecard .ct-sum');
      for (const s of sums) expect(Math.abs(s.width - 40)).toBeLessThanOrEqual(0.5);
      const heads = await spansOf(page, '#past-scorecard .nt-h');
      expect(heads[1].y).toBeGreaterThanOrEqual(tables[0].y + tables[0].height + 15);
      within1px(midOf(await spanOf(page, '#past-scorecard .tot-n')), midOf(sums[1]), '합계 in the sum column');
      // v50: the hole columns are buttons that open the hole's fixing, in the same places.
      await expect(page.locator('#past-scorecard button')).toHaveCount(18);
      // Its analysis tiles keep one line per value at 360 too, and Par별 평균's three tiles one height.
      expect(await oneLine(page, '#past-analysis .metrics dd')).not.toContain(false);
      const three = await spansOf(page, '#past-analysis .metrics.three > div');
      for (const t of three) within1px(t.height, three[0].height, 'Par별 평균 tiles');
      expect(await page.locator('#past').evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
    });

    test('분석: both charts draw the same 12px bars at one pitch, and each tile holds one value on one line', async ({ page }) => {
      await open(page);
      await seed(page, SEVEN_HOLES, 5);
      await tab(page, '스코어카드').tap();
      await page.getByRole('radio', { name: '분석', exact: true }).tap();
      await settled(page);
      const bars = await page.locator('#lost-bars .bar, #lost-bars .bar i, #analysis .bar-track, #analysis .bar-fill').evaluateAll((list) => list.map((el) => ({
        h: el.getBoundingClientRect().height, r: getComputedStyle(el).borderTopLeftRadius,
      })));
      // One rounding for both, a pill end to end (v30: the full radius; v46: the 12px control radius, half or more of a
      // 12px bar's height, still draws it as a pill).
      for (const b of bars) {
        expect(Math.abs(b.h - 12)).toBeLessThanOrEqual(0.5);
        expect(parseFloat(b.r), `${b.r} on a ${b.h}px bar`).toBeGreaterThanOrEqual(b.h / 2);
      }
      const pitch = async (selector: string) => {
        const rows = await spansOf(page, selector);
        return rows.slice(1).map((r, k) => r.y - rows[k].y);
      };
      const pitches = [...await pitch('#lost-bars li'), ...await pitch('#analysis .bar-row')];
      for (const p of pitches) within1px(p, pitches[0], 'row pitch');
      expect(await oneLine(page, '#analysis .metrics dd')).not.toContain(false);
      const three = await spansOf(page, '#analysis .metrics.three > div');
      for (const t of three) within1px(t.height, three[0].height, 'Par별 평균 tiles');
      await expect(page.locator('#analysis .metrics.three dt').first()).toHaveText(/^Par \d(\d홀)?$/);
    });

    test('지난 라운드: 지금 라운드 reads on two whole lines under its title, and a lone trends tile spans the card', async ({ page }) => {
      await open(page);
      await seed(page, Object.fromEntries(Object.entries(SEVEN_HOLES).slice(0, 5)), 5);
      await seedKept(page, 5);
      await tab(page, '지난 라운드').tap();
      await settled(page);
      const card = await edgesOf(page, '#hist-view .now');
      for (const line of ['#now-sub .now-course', '#now-sub .now-meta']) {
        expect(await linesOf(page, line), line).toBe(1);
        const box = await spanOf(page, line);
        within1px(box.x, card.inLeft, `${line} left`);
        within1px(endOf(box), card.inRight, `${line} right`);
      }
      await expect(page.locator('#now-sub .now-meta')).toHaveText(/^\d{1,2}월 \d{1,2}일, 5홀 기록$/);
      // The date never breaks inside itself.
      const dateTops = await page.locator('#now-sub .now-meta').evaluate((el) => {
        const text = el.firstChild!;
        const range = document.createRange();
        range.setStart(text, 0);
        range.setEnd(text, text.textContent!.indexOf(','));
        return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
      });
      expect(dateTops).toBe(1);
      within1px(await baselineOf(page, '#now-score'), await baselineOf(page, '#now-title'), 'score on the title’s baseline');
      // One kept round, not a full 18: its 라운드 tile alone spans the trends.
      const box = await edgesOf(page, '#history');
      const tile = await spanOf(page, '#history-trends .metrics > div');
      within1px(tile.x, box.inLeft, 'trends tile left');
      within1px(endOf(tile), box.inRight, 'trends tile right');
      await expect(page.locator('#history-trends .metrics dd').first()).toHaveText('1회18홀 0회');
    });
  });
}

test.describe('v23 on a 375×553 phone', () => {
  test.use({ viewport: { width: 375, height: 553 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

  test('라운드 요약 keeps its buttons in view while the rest scrolls under them, in 큰 글씨 too', async ({ page }) => {
    await open(page);
    for (const big of [false, true]) {
      if (big) await page.evaluate((key) => localStorage.setItem(key, JSON.stringify({ ...JSON.parse(localStorage.getItem(key) ?? '{}'), big: true })), PREFS_KEY);
      await summarise(page, SUMMARY_HOLES(true));
      if (big) await expect(page.locator('body')).toHaveClass(/big/);
      const where = big ? '큰 글씨' : '기본 글씨';
      const archive = await spanOf(page, '#sum-archive');
      expect(archive.y, `${where}: 보관 in view`).toBeGreaterThanOrEqual(0);
      expect(archive.y + archive.height, `${where}: 보관 in view`).toBeLessThanOrEqual(553);
      const body = page.locator('#summary .sum-body');
      const over = await body.evaluate((el) => el.scrollHeight - el.clientHeight);
      expect(over, `${where}: the rest scrolls`).toBeGreaterThan(0);
      // A line over the buttons while the rest scrolls under them.
      expect(await page.locator('#summary .sum-actions').evaluate((el) => getComputedStyle(el, '::before').opacity), where).toBe('1');
      await body.evaluate((el) => el.scrollTo(0, el.scrollHeight));
      await settled(page);
      within1px((await spanOf(page, '#sum-archive')).y, archive.y, `${where}: 보관 stays put`);
      expect(await sideScroll(page)).toBe(0);
      await page.getByRole('button', { name: '요약 닫기' }).click();
      await expect(page.locator('#summary')).toBeHidden();
    }
  });
});

for (const [width, height] of [[360, 640], [375, 553], [375, 667], [390, 844]]) {
  test.describe(`v23 코스 선택 on a ${width}×${height} phone`, () => {
    test.use({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

    test('names the chosen course whole on at most two lines, and the list opens and rests on whole rows', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('#picker')).toBeVisible();
      await settled(page);
      const label = page.locator('#picker-label');
      const whole = () => label.evaluate((el) => el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight);
      await expect(label).toHaveText('에버리스 골프리조트');
      expect(await whole(), 'name not cut').toBe(true);
      expect(await linesOf(page, '#picker-label')).toBeLessThanOrEqual(2);
      // The chosen course's row opens at the list's top, unless the list is scrolled to its end.
      const list = page.locator('#picker-list');
      const atEnd = await list.evaluate((el) => el.scrollTop >= el.scrollHeight - el.clientHeight - 1);
      // Since v41 the list keeps 8px of room inside, so its top is its inner edge.
      const pad = await list.evaluate((el) => parseFloat(getComputedStyle(el).paddingTop));
      if (!atEnd) within1px((await spanOf(page, "#picker-list .course[aria-pressed='true']")).y, (await spanOf(page, '#picker-list')).y + pad, 'chosen row at the top');
      // Scrolled part of a row, the list comes to rest on a row's top.
      await list.evaluate((el) => new Promise<void>((resolve) => {
        el.addEventListener('scrollend', () => resolve(), { once: true });
        setTimeout(resolve, 1500);
        el.scrollTo({ top: 30 });
      }));
      await settled(page);
      const top = (await spanOf(page, '#picker-list')).y + pad;
      const rows = await spansOf(page, '#picker-list > li');
      expect(rows.some((r) => Math.abs(r.y - top) <= 1), `rows at ${rows.map((r) => (r.y - top).toFixed(1)).join(', ')}`).toBe(true);
      // A long name still fits two lines, nothing cut, and 이 코스로 시작 stays on screen.
      await page.getByRole('searchbox', { name: '골프장 검색' }).fill('아난티');
      await page.locator('#picker-list button', { hasText: '아난티 클럽 제주' }).tap();
      await expect(label).toHaveText('아난티 클럽 제주 (구 세인트포)');
      expect(await whole(), 'long name not cut').toBe(true);
      expect(await linesOf(page, '#picker-label')).toBeLessThanOrEqual(2);
      const start = await spanOf(page, '#picker-start');
      expect(start.y + start.height).toBeLessThanOrEqual(height);
      expect(await sideScroll(page)).toBe(0);
    });
  });
}

for (const [width, height] of [[360, 640], [390, 844]]) {
  test.describe(`v23 round buttons on a ${width}×${height} phone`, () => {
    test.use({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

    test('라운드 요약 puts a 44px close on the title’s line, its ring’s halo inside, and its zero counts quiet', async ({ page, context, browserName }) => {
      await useClipboard(page, context, browserName);
      await useShare(page, 'none');
      await finishRound(page);
      await expect(previewImage(page)).toBeVisible();
      await page.locator('#summary').evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)));
      const inner = await edgesOf(page, '#summary');
      const close = await spanOf(page, '#sum-close');
      expect(Math.abs(close.width - 44)).toBeLessThanOrEqual(0.5);
      expect(Math.abs(close.height - 44)).toBeLessThanOrEqual(0.5);
      const line = await page.locator('#sum-title').evaluate((el) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        const first = range.getClientRects()[0];
        return first.top + first.height / 2;
      });
      within1px(close.y + close.height / 2, line, 'close on the title’s line');
      within1px(endOf(close), inner.inRight, 'close on the inner right edge');
      const card = await spanOf(page, '#sum-card');
      expect(card.y - (close.y + close.height)).toBeGreaterThanOrEqual(24);
      // The ring's halo inside its box (v30: an inset outline, no shadow).
      const halo = await page.locator('#sum-ring').evaluate((el) => {
        const s = getComputedStyle(el);
        return { shadow: s.boxShadow, width: parseFloat(s.outlineWidth), offset: parseFloat(s.outlineOffset) };
      });
      expect(halo.shadow, 'no shadow').toBe('none');
      expect(halo.width, 'a halo').toBeGreaterThan(0);
      expect(halo.offset, 'drawn inside the box').toBeLessThanOrEqual(-halo.width);
      within1px((await spanOf(page, '#sum-ring')).x, inner.inLeft, 'ring on the inner left edge');
      // A count of 0 steps back (its tone "none"), still 3:1; the others keep their tone.
      const marks = await page.locator('#sum-marks .m').evaluateAll((list) => list.map((el) => ({ n: el.textContent, tone: el.getAttribute('data-tone'), mark: el.getAttribute('data-mark') })));
      expect(marks.map((m) => m.n)).toEqual(['0', '1', '1', '0', '1', '0']);
      marks.forEach((m, k) => (m.n === '0' ? expect(m.tone, `mark ${k + 1}`).toBe('none') : expect(m.tone, `mark ${k + 1}`).not.toBe('none')));
      // Each digit against what is under it: the tile, or for 트리플+ the square it fills in its mark's colour.
      const tile = marks.flatMap((m, k) => (m.mark === 'triple' ? [] : [{ sel: `#sum-marks li:nth-child(${k + 1}) .m b`, min: 3 }]));
      for (const r of await contrastOf(page, tile)) expect(r.ratio!, r.sel).toBeGreaterThanOrEqual(3);
      // v39: the 트리플+ square is light glass (white 24%) on the tile, its digit white (v30–v38: filled in the mark's colour).
      const triple = marks.findIndex((m) => m.mark === 'triple') + 1;
      const [onSquare] = await contrastOf(page, [{ sel: `#sum-marks li:nth-child(${triple}) .m b`, min: 3, also: [`#sum-marks li:nth-child(${triple}) .m::before`] }]);
      expect(onSquare.ratio!, '트리플+ digit on its square').toBeGreaterThanOrEqual(3);
      // The marks themselves, quiet or not, stand 3:1 off the tile.
      for (const r of await contrastOf(page, marks.map((_, k) => ({ sel: `#sum-marks li:nth-child(${k + 1}) .m`, min: 3 })))) expect(r.ratio!, `${r.sel} drawn`).toBeGreaterThanOrEqual(3);
    });

    test('지난 라운드 열기 lines its round buttons up like the summary’s: 52px, 8px apart, glyphs centred, each word centred under its circle (v49)', async ({ page, context, browserName }) => {
      await useClipboard(page, context, browserName);
      await useShare(page, 'none');
      await finishRound(page);
      await expect(previewImage(page)).toBeVisible();
      await page.locator('#summary').evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)));
      const summary = await roundRow(page, '#summary .sum-actions', '#summary');
      await page.getByRole('button', { name: '지난 라운드에 보관' }).click();
      await pastItems(page).first().tap();
      await expect(page.locator('#past')).toBeVisible();
      await settled(page);
      const past = await roundRow(page, '#past .round-actions', '#past .past-body');
      expect(past.buttons).toHaveLength(3);
      for (const [name, row] of [['summary', summary], ['past', past]] as const) {
        within1px(row.buttons[0].x, row.left, `${name}: first button on the content edge`);
        const gaps = row.buttons.slice(1).map((b, k) => b.x - (row.buttons[k].x + row.buttons[k].width));
        for (const gap of gaps) within1px(gap, 8, `${name}: gap`);
        for (const b of row.buttons) {
          within1px(b.height, 52, `${name}: height`);
          within1px(b.y, row.buttons[0].y, `${name}: one line`);
          if (b.glyph) {
            within1px(b.glyph.x, b.x + b.width / 2, `${name}: glyph centred across`);
            within1px(b.glyph.y, b.y + b.height / 2, `${name}: glyph centred down`);
          }
          // v49: the word, centred under the circle 4px below it, inside the button, on one line with the others.
          if (b.word) {
            within1px(b.word.x, b.x + b.width / 2, `${name} ${b.word.text}: word centred under its circle`);
            within1px(b.word.top - (b.y + b.height), 4, `${name} ${b.word.text}: 4px under the circle`);
            expect(b.word.bottom, `${name} ${b.word.text}: inside the button`).toBeLessThanOrEqual(b.word.end + 0.5);
            within1px(b.word.top, row.buttons[0].word!.top, `${name} ${b.word.text}: one line of words`);
          }
        }
        expect(row.buttons.slice(0, 3).map((b) => b.word?.text), `${name}: the words`).toEqual(['복사', '저장', '메일']);
      }
      // 보관 keeps its place and size: the rest of the row, 52px, on the circles' line.
      const keep = summary.buttons[3];
      expect(keep.word).toBeNull();
      within1px(keep.x, summary.buttons[2].x + summary.buttons[2].width + 8, '보관 right after 메일');
      for (const k of [0, 1, 2]) within1px(past.buttons[k].width, summary.buttons[k].width, `button ${k + 1} as wide as the summary's`);
      expect(await page.locator('#past').evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
    });
  });
}

test('공유 in the summary wears the copy icon where it can only copy, the share icon where it shares, both from one icon family (v23)', async ({ page, context, browserName }) => {
  await useClipboard(page, context, browserName);
  await useShare(page, 'none');
  await finishRound(page);
  const share = page.locator('#sum-share');
  await expect(share).toHaveAttribute('data-icon', 'copy');
  await expect(share).toHaveAccessibleName('결과 복사');
  await share.click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain('1번 Par4: 4타 (E) 드1 그1 퍼2');
  for (const svg of await page.locator('#summary .sum-actions svg').all()) {
    await expect(svg).toHaveAttribute('viewBox', '0 0 24 24');
    await expect(svg).toHaveCSS('stroke-width', '1.75px');
  }
});

test('공유 in the summary wears the share icon where the browser has a share sheet (v23)', async ({ page }) => {
  await useShare(page, 'files');
  await finishRound(page);
  await expect(page.locator('#sum-share')).toHaveAttribute('data-icon', 'share');
  await expect(page.locator('#sum-share')).toHaveAccessibleName('공유');
});

for (const mode of ['files', 'text', 'none'] as const) {
  test(`지난 라운드 열기 shares the round as the summary does, without a request or new storage: ${mode} (v23)`, async ({ page, context, browserName }) => {
    if (mode === 'none') await useClipboard(page, context, browserName);
    await useShare(page, mode);
    const requests = outgoing(page);
    await open(page);
    await seedKept(page, 5);
    const keys = await page.evaluate(() => Object.keys(localStorage).sort());
    await tab(page, '지난 라운드').click();
    await pastItems(page).first().click();
    const dialog = page.locator('#past');
    await expect(dialog).toBeVisible();
    const share = dialog.locator('#past-share');
    // The image is drawn once the round shows, so a tap shares it at once.
    await expect(dialog.locator('.round-actions')).toHaveAttribute('data-state', 'ready');
    await expect(dialog.getByRole('link', { name: '이메일로 보내기' })).toBeVisible();
    if (mode === 'files') {
      await expect(share).toHaveAttribute('data-icon', 'share');
      await expect(dialog.locator('#past-save')).toBeHidden();
      await share.click();
      await expect.poll(async () => (await sharedData(page)).length).toBe(1);
      const [data] = await sharedData(page);
      expect(data.files).toHaveLength(1);
      expect(data.files[0]).toMatchObject({ name: 'fairway-note-2026-10-01.png', type: 'image/png', head: PNG_HEAD });
      expect(data.text).toContain('1번 Par4: 4타 (E) 드1 그1 퍼2');
    } else if (mode === 'text') {
      await expect(share).toHaveAttribute('data-icon', 'share');
      await expect(dialog.locator('#past-save')).toBeVisible();
      await share.click();
      await expect.poll(async () => (await sharedData(page)).length).toBe(1);
      const [data] = await sharedData(page);
      expect(data.files).toEqual([]);
      expect(data.text).toContain('1번 Par4: 4타 (E) 드1 그1 퍼2');
    } else {
      await expect(share).toHaveAttribute('data-icon', 'copy');
      await expect(share).toHaveAccessibleName('결과 복사');
      await expect(dialog.locator('#past-save')).toBeVisible();
      await share.click();
      await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain('1번 Par4: 4타 (E) 드1 그1 퍼2');
      await expect(dialog.locator('#past-status')).toContainText('복사했어요');
    }
    for (const svg of await dialog.locator('.round-actions svg').all()) {
      await expect(svg).toHaveAttribute('viewBox', '0 0 24 24');
      await expect(svg).toHaveCSS('stroke-width', '1.75px');
    }
    await expect(dialog.getByRole('button', { name: '이 라운드 지우기' })).toBeVisible();
    expect(requests).toEqual([]);
    expect(await page.evaluate(() => Object.keys(localStorage).sort())).toEqual(keys);
    expect(await page.evaluate(() => ({ session: sessionStorage.length, cookies: document.cookie }))).toEqual({ session: 0, cookies: '' });
  });
}

test('outside 기록 every text takes one of three weights: values 800, labels 600, helper text 400 (v23)', async ({ page }) => {
  test.setTimeout(90_000);
  const offs: string[] = [];
  const check = async (where: string) => {
    await settled(page);
    for (const off of await offWeights(page)) offs.push(`${where}: ${off}`);
  };
  await page.goto('/');
  await expect(page.locator('#picker')).toBeVisible();
  await check('코스 선택');
  await page.getByRole('button', { name: '이 코스로 시작' }).click();
  await showCard(page);
  await check('스코어카드, empty');
  await tab(page, '지난 라운드').click();
  await check('지난 라운드, empty');
  await seed(page, SEVEN_HOLES, 5);
  await showCard(page);
  await check('스코어카드');
  // A label steps back from its value by weight alone where they share a size.
  for (const [selector, weight] of [['#scorecard .c-hole', '600'], ['#scorecard .ct .m b', '800'], ['#sc-hero .sh-stats dt', '600'], ['#sc-hero .sh-stats dd', '800'], ['#finish-round', '600']]) {
    expect(await weightOf(page, selector), selector).toBe(weight);
  }
  await page.locator('#edit-par').click();
  await check('파 수정');
  await page.locator('#edit-par').click();
  await menu(page);
  await check('메뉴');
  await closeMenu(page);
  await showEntry(page);
  await page.locator('#hole-btn').click();
  await expect(page.locator('#strip')).toBeVisible();
  await check('홀 목록');
  await page.keyboard.press('Escape');
  // The club panel opens from the club's number (v18) or its name above the capsule (v20).
  await page.locator('.club-approach :is(button.club-lbl, button.shot-num)').click();
  await expect(page.locator('#shot-panel')).toBeVisible();
  await check('클럽 상세');
  await page.keyboard.press('Escape');
  await showCard(page);
  await page.locator('#finish-round').click();
  await page.getByRole('button', { name: '그대로 마치기' }).click();
  await expect(page.locator('#summary')).toBeVisible();
  await check('요약');
  for (const [selector, weight] of [['.sum-stats dt', '600'], ['.sum-stats dd', '800'], ['.sum-stats dd small', '400'], ['#sum-insight span', '600'], ['#sum-insight b', '800'], ['#sum-vs span', '600'], ['#sum-vs b', '800']]) {
    expect(await weightOf(page, selector), selector).toBe(weight);
  }
  await page.getByRole('button', { name: '지난 라운드에 보관' }).click();
  await expect(page.locator('#hist-view')).toBeVisible();
  await check('지난 라운드, kept');
  expect(await weightOf(page, '#bk-later')).toBe('600');
  expect(await weightOf(page, '.past-when')).toBe('600');
  await pastItems(page).first().click();
  await expect(page.locator('#past')).toBeVisible();
  await check('지난 라운드 열기');
  expect(offs).toEqual([]);
});

/**
 * Holds the mouse on `selector`, checks its colour changed and its `text` still reads 4.5:1, then lets go on `away`, a
 * neighbour on screen, so nothing is clicked; afterwards the colour is back (v23).
 */
async function press(page: Page, selector: string, text: string | null, away: string, unders?: string[]) {
  const bg = () => page.locator(selector).first().evaluate((el) => getComputedStyle(el).backgroundColor);
  await page.locator(selector).first().scrollIntoViewIfNeeded();
  await settled(page);
  const rest = await bg();
  const box = (await page.locator(selector).first().boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await settled(page);
  expect(await bg(), `${selector} pressed`).not.toBe(rest);
  if (text) {
    const [c] = await contrastOf(page, [{ sel: text, min: 4.5, unders }]);
    expect(c.ratio!, `${text} while pressed`).toBeGreaterThanOrEqual(4.5);
  }
  const quiet = (await page.locator(away).first().boundingBox())!;
  await page.mouse.move(quiet.x + quiet.width / 2, quiet.y + quiet.height / 2, { steps: 4 });
  await page.mouse.up();
  await settled(page);
  expect(await bg(), `${selector} let go`).toBe(rest);
}
const ROUGH = ['--rough'];   // the picker's rough, flat since v31

test('코스 선택, 스코어카드 and the menu answer a press with their colour, keep their text readable, and let go (v23)', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('/');
  await expect(page.locator('#picker')).toBeVisible();
  await settled(page);
  await press(page, ".picker .chip[aria-pressed='false']", ".picker .chip[aria-pressed='false']", '#picker-title', ROUGH);
  await press(page, ".pk-len button[aria-pressed='false']", ".pk-len button[aria-pressed='false']", '#picker-label');
  await press(page, ".nine-pick button[aria-checked='false']", ".nine-pick button[aria-checked='false']", '#picker-label');
  await press(page, '#picker-start', '#picker-start', '#picker-label');
  await page.getByRole('button', { name: '이 코스로 시작' }).click();
  await showCard(page);
  await press(page, '#sh-go', '#sh-go', '#sh-empty .sh-e1');
  await seed(page, SEVEN_HOLES, 5);
  await showCard(page);
  await press(page, '#edit-par', '#edit-par', '#card-view .sc-title h2');
  await press(page, '#scorecard [data-hole="0"]', '#scorecard [data-hole="0"] .c-par', '#scorecard .nt-h b');
  await press(page, '#finish-round', '#finish-round', '#save-state');
  await page.locator('#edit-par').click();
  await press(page, '#edit-par', '#edit-par', '#card-view .sc-title h2');
  await page.locator('#edit-par').click();
  await menu(page, '새 라운드');
  // Let go on a neighbour still on screen inside the sheet: outside it, the release would be a tap on the backdrop. Since
  // v36 the × sits on the title's line, so the title is that neighbour.
  await press(page, '#menu-close', '#menu-close', '#menu-title');
  // 새 라운드 시작 and 취소 share a row, so each lets go on the other: still on screen when the sheet scrolls. The menu is
  // taller than an iPhone's sheet since 말로 입력 (v21), and the question above the row can scroll out of it (merged v23).
  await press(page, '#mp-new [data-collapse]', '#mp-new [data-collapse]', '#new-round');
  await press(page, '#new-round', '#new-round', '#mp-new [data-collapse]');
  await page.locator('#new-round').click();
  await expect(page.locator('#picker-cancel')).toBeVisible();
  await settled(page);
  await press(page, '#picker-cancel', '#picker-cancel', '#picker-title', ROUGH);
});

test('라운드 마치기, the summary and 지난 라운드 answer a press with their colour, keep their text readable, and let go (v23)', async ({ page }) => {
  test.setTimeout(90_000);
  await open(page);
  await seed(page, SEVEN_HOLES, 5);
  await showCard(page);
  await page.locator('#finish-round').click();
  await expect(page.locator('#check')).toBeVisible();
  await settled(page);
  await press(page, '#check-go', '#check-go', '#check-title');
  await press(page, '#check-finish', '#check-finish', '#check-title');
  await press(page, '#check-close', null, '#check-title');
  await page.getByRole('button', { name: '그대로 마치기' }).click();
  await expect(page.locator('#summary')).toBeVisible();
  await page.locator('#summary').evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)));
  await press(page, '#sum-close', null, '#sum-title');
  await press(page, '#sum-share .ra-ico', null, '#sum-title');
  await press(page, '#sum-archive', '#sum-archive', '#sum-title');
  await page.getByRole('button', { name: '지난 라운드에 보관' }).click();
  await expect(page.locator('#backup-card')).toBeVisible();
  await press(page, '#bk-later', '#bk-later', '#bk-h');
  await press(page, '#bk-save', '#bk-save', '#bk-h');
  await pastItems(page).first().click();
  await expect(page.locator('#past')).toBeVisible();
  await settled(page);
  await press(page, '#past-close', '#past-close', '#past-title');
  await press(page, '#past-share .ra-ico', null, '#past-title');
  await press(page, '#past-delete', '#past-delete', '#past-title');
  // With reduced motion the colour changes at once.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await page.locator('#past-close').evaluate((el) => getComputedStyle(el).transitionDuration)).toBe('0s');
});

test('지난 라운드 says each thing once: the header counts, the backup card tells, the list keeps quiet (v23)', async ({ page }) => {
  await open(page);
  await tab(page, '지난 라운드').click();
  await expect(page.locator('#hist-sub')).toHaveText('보관한 라운드 0개');
  expect(await page.locator('#hist-sub').textContent()).not.toBe(await page.locator('#history-empty .he-1').textContent());
  await seed(page, { 0: { driver: 1, approach: 1, putts: 2 } }, 1);
  await showCard(page);
  await page.locator('#finish-round').click();
  await page.getByRole('button', { name: '그대로 마치기' }).click();
  await page.getByRole('button', { name: '지난 라운드에 보관' }).click();
  await expect(page.locator('#backup-card')).toBeVisible();
  // The list's status line still tells a screen reader, but the card says it on screen.
  const status = page.locator('#history-status');
  await expect(status).toHaveText(/라운드를 지난 라운드에 보관했어요\.$/);
  await expect(status).toHaveAttribute('role', 'status');
  const box = (await status.boundingBox())!;
  expect(box.width <= 1 && box.height <= 1, `status ${box.width}×${box.height}`).toBe(true);
  await expect(page.locator('#hist-sub')).toHaveText('보관한 라운드 1개');
  // Put away, the card takes the line with it: nothing says it twice.
  await page.getByRole('button', { name: '나중에' }).click();
  await expect(page.locator('#backup-card')).toBeHidden();
  await expect(status).toBeEmpty();
  await expect(status).toBeHidden();
});

for (const [width, height] of [[360, 640], [375, 553]]) {
  test.describe(`v23 with wider type, as on Linux and Android, on a ${width}×${height} phone`, () => {
    // Only to add the stand-in fonts: the page's own CSP blocks injected styles.
    test.use({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, bypassCSP: true });

    test('with other fonts, the hole columns keep their places and 라운드 요약 keeps 보관 on screen, every value inside its tile', async ({ page }) => {
      await open(page);
      await seed(page, { ...SEVEN_HOLES, 0: { ...SEVEN_HOLES[0], tags: { driver: ['fairway'] } } } as Record<number, Record<string, number>>, 5);
      await page.addStyleTag({ content: OTHER_TYPE });
      await showCard(page);
      await settled(page);
      const columns = await spansOf(page, '#scorecard button[data-hole]');
      const heads = await spansOf(page, '#scorecard button[data-hole] .c-hole');
      expect(columns).toHaveLength(18);
      columns.forEach((c, k) => {
        within1px(c.width, heads[k].width, `hole ${k + 1} width`);
        expect(c.width, `hole ${k + 1} width`).toBeGreaterThanOrEqual(24);
      });
      // Each hole number stays inside its column.
      const spill = await page.locator('#scorecard button[data-hole] .c-hole').evaluateAll((list) => list.filter((el) => el.scrollWidth > el.clientWidth + 1).map((el) => el.textContent));
      expect(spill).toEqual([]);
      expect(await sideScroll(page)).toBe(0);
      await page.locator('#finish-round').click();
      await page.getByRole('button', { name: '그대로 마치기' }).click();
      await expect(page.locator('#summary')).toBeVisible();
      await page.locator('#summary').evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)));
      const archive = await spanOf(page, '#sum-archive');
      expect(archive.y, '보관 on screen').toBeGreaterThanOrEqual(0);
      expect(archive.y + archive.height, '보관 on screen').toBeLessThanOrEqual(height);
      // Whatever does not fit scrolls under the buttons, which stay put.
      await page.locator('#summary .sum-body').evaluate((el) => el.scrollTo(0, el.scrollHeight));
      await settled(page);
      within1px((await spanOf(page, '#sum-archive')).y, archive.y, '보관 stays put');
      const out = await page.locator('#sum-stats dd').evaluateAll((list) => list.filter((el) => el.scrollWidth > el.clientWidth + 1).map((el) => el.textContent));
      expect(out, 'values inside their tiles').toEqual([]);
      expect(await page.locator('#summary').evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
      expect(await sideScroll(page)).toBe(0);
    });

    test('with other fonts, the course name stays whole and 지금 라운드 keeps its date on one line', async ({ page }) => {
      await page.goto('/');
      await page.addStyleTag({ content: OTHER_TYPE });
      await expect(page.locator('#picker')).toBeVisible();
      await settled(page);
      const label = page.locator('#picker-label');
      const whole = () => label.evaluate((el) => el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight);
      expect(await whole(), 'name not cut').toBe(true);
      await page.getByRole('searchbox', { name: '골프장 검색' }).fill('아난티');
      await page.locator('#picker-list button', { hasText: '아난티 클럽 제주' }).tap();
      await expect(label).toHaveText('아난티 클럽 제주 (구 세인트포)');
      expect(await whole(), 'long name not cut').toBe(true);
      const start = await spanOf(page, '#picker-start');
      expect(start.y + start.height, '이 코스로 시작 on screen').toBeLessThanOrEqual(height);
      expect(await sideScroll(page)).toBe(0);
      await page.getByRole('button', { name: '이 코스로 시작' }).tap();
      await seed(page, Object.fromEntries(Object.entries(SEVEN_HOLES).slice(0, 5)), 5);
      await page.addStyleTag({ content: OTHER_TYPE });
      await tab(page, '지난 라운드').tap();
      await settled(page);
      expect(await linesOf(page, '#now-sub .now-meta'), 'date line').toBe(1);
      expect(await linesOf(page, '#now-sub .now-course'), 'course line').toBe(1);
      within1px(await baselineOf(page, '#now-score'), await baselineOf(page, '#now-title'), 'score on the title’s baseline');
      expect(await sideScroll(page)).toBe(0);
    });
  });
}

/* ---------- v25: the icon family (the golf set since v54), the share image in Pretendard, the hole number whole at 360 ---------- */

test('draws its UI icons from its own golf set at the family’s line, each centred within 1px in its button, tab or tile (v25, v54)', async ({ page }) => {
  await open(page);
  // What an icon draws, shape by shape (the browser's own serialization, so attribute order and spacing do not matter).
  const shapes = (selector: string) => page.locator(selector).first().evaluate((svg) => [...svg.children].map((el) => el.outerHTML.replace(/\s+/g, ' ')));
  const same = async (selector: string, name: ShapeName) => {
    const want = await page.evaluate((markup) => {
      const t = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      t.innerHTML = markup;
      return [...t.children].map((el) => el.outerHTML.replace(/\s+/g, ' '));
    }, SHAPES[name]);
    expect(await shapes(selector), `${selector} draws ${name}`).toEqual(want);
  };
  await same('#bar-menu svg', 'menu');
  await same('#prev-hole svg', 'chevron-left');
  await same('#next-hole svg', 'chevron-right');
  for (const [tab, name] of [['.home-link', 'home'], ['#tab-card', 'scorecard'], ['#tab-entry', 'pencil'], ['#tab-hist', 'history']] as const) await same(`${tab} svg`, name);
  await same('.club-driver .plus svg', 'plus');
  await same('.club-driver .minus svg', 'minus');
  await same('.club-driver .club-lbl svg', 'driver');
  // Every icon on the page has its shapes (no placeholder left empty).
  const empty = await page.evaluate(() => [...document.querySelectorAll('svg[data-icon]')].filter((svg) => !svg.children.length).map((svg) => svg.getAttribute('data-icon')));
  expect(empty).toEqual([]);
  // v54: every icon at the family's line, the floating island's too (1.5 in v39–v53); 2.6 below 16px and 2.4 the
  // capsules' marks. A drawing's detail lines at 1.2.
  const lines = await page.evaluate(() => [...new Set([...document.querySelectorAll('svg[data-icon]')].filter((svg) => !svg.closest('#views')).map((svg) => getComputedStyle(svg).strokeWidth))]);
  expect(lines.every((w) => ['1.75px', '2.6px', '2.4px'].includes(w)), lines.join(', ')).toBe(true);
  const island = await page.evaluate(() => [...new Set([...document.querySelectorAll('#views svg[data-icon]')].map((svg) => getComputedStyle(svg).strokeWidth))]);
  expect(island).toEqual(['1.75px']);
  const details = await page.evaluate(() => [...new Set([...document.querySelectorAll('svg[data-icon] .ic-d')].map((el) => getComputedStyle(el).strokeWidth))]);
  expect(details).toEqual(['1.2px']);
  // Each drawing that stands alone in a round button, tab, tile or circle sits centred: its drawn shapes within 1px of the
  // box's centre. v54 measures every drawing so placed (v25–v53: the bar, the tabs and the menu's tiles).
  const offCentre = (selector: string) => page.evaluate((selector) => [...document.querySelectorAll<SVGSVGElement>(selector)]
    .filter((svg) => svg.getClientRects().length)
    .map((svg) => {
      const r = svg.getBoundingClientRect();
      const shapes = svg.getBBox();
      const scale = r.width / 24;
      const box = svg.parentElement!.getBoundingClientRect();
      const dx = r.left + (shapes.x + shapes.width / 2) * scale - (box.left + box.width / 2);
      const dy = r.top + (shapes.y + shapes.height / 2) * scale - (box.top + box.height / 2);
      return { icon: svg.dataset.icon, dx: Math.round(dx * 100) / 100, dy: Math.round(dy * 100) / 100 };
    }), selector);
  const off = (list: { dx: number; dy: number }[]) => list.filter(({ dx, dy }) => Math.abs(dx) > 1 || Math.abs(dy) > 1);
  const names = (list: { icon?: string }[]) => list.map(({ icon }) => icon).sort();
  const onBars = await offCentre('#entry .round svg[data-icon], .tabbar .ti svg');
  // 메뉴 at the bar's right end since v32, after the three views; 홈 left the bar for the top left.
  expect(onBars.map(({ icon }) => icon)).toEqual(['chevron-left', 'chevron-right', 'scorecard', 'pencil', 'history', 'menu']);
  expect(off(onBars)).toEqual([]);
  await menu(page);
  const tiles = await offCentre('.mi .ic svg');
  // Nine since v51 (대비 높게's half-dark circle, drawn by the script, under 큰 글씨); the flag stands on its green.
  expect(tiles.map(({ icon }) => icon)).toEqual(['mulligan', 'new-round', 'flag', 'send', 'download', 'text-size', 'contrast', 'microphone', 'info']);
  expect(off(tiles)).toEqual([]);
  const menuButtons = await offCentre('#menu-close svg, #mulligan-minus svg, #mulligan-plus svg');
  expect(names(menuButtons)).toEqual(['close', 'minus', 'plus']);
  expect(off(menuButtons)).toEqual([]);
  await closeMenu(page);
  // 상세: the penalties in their round buttons and the tee shot's arrows.
  await page.getByRole('button', { name: '상세', exact: true }).click();
  if (await page.locator('#split-tip').isVisible()) await page.locator('#split-tip').click();
  await settled(page);
  const detail = await offCentre('.pen-icon svg, .dir svg');
  expect(names(detail)).toEqual(['bunker', 'chevron-left', 'chevron-right', 'chevrons-left', 'chevrons-right', 'hazard', 'ob']);
  expect(off(detail)).toEqual([]);
  await page.getByRole('button', { name: '기본', exact: true }).click();
  // 지난 라운드 before a round is kept: its clock on a glass circle.
  await tab(page, '지난 라운드').click();
  const kept = await offCentre('.he-icon svg');
  expect(names(kept)).toEqual(['history']);
  expect(off(kept)).toEqual([]);
  // 라운드 마치기's check (a hole played without a putt, the rest blank): the empty cell and the putter in their tiles, 닫기.
  await showEntry(page);
  await tap(page, 'driver');
  await showCard(page);
  await page.locator('#finish-round').click();
  await expect(page.locator('#check')).toBeVisible();
  const check = await offCentre('#check-list .ci svg, #check-close svg');
  expect(names(check)).toEqual(['blank', 'close', 'putter']);
  expect(off(check)).toEqual([]);
  // The summary's round buttons and 닫기.
  await page.locator('#check-finish').click();
  await expect(page.locator('#summary')).toBeVisible();
  const summary = await offCentre('#summary .ra-ico svg, #sum-close svg');
  // Every round button shown (공유 or 결과 복사 and 메일, with 이미지 저장 where the image cannot be shared as a file:
  // an iPhone shares it, so two there) and 닫기.
  const shown = await page.locator('#summary .ra-ico').evaluateAll((list) => list.filter((el) => el.getClientRects().length).length);
  expect(shown).toBeGreaterThanOrEqual(2);
  expect(summary.length).toBe(shown + 1);
  expect(off(summary)).toEqual([]);
});

// v25–v53 shipped Tabler's MIT notice beside the built files; v54's icons are all the app's own, so no Tabler file is
// built, requested or kept for offline use.
test('requests and precaches no Tabler file: every icon is the app’s own drawing (v54)', async ({ page }) => {
  const asked: string[] = [];
  page.on('request', (r) => asked.push(r.url()));
  await open(page);
  await menu(page);
  await closeMenu(page);
  expect(asked.filter((url) => /tabler/i.test(url))).toEqual([]);
  // The worker's list of files to keep (read from outside the page: its CSP allows no fetch).
  const worker = await (await page.request.get('sw.js')).text();
  expect(worker).not.toMatch(/tabler/i);
  // Nor built: the old notice's path answers with no notice (the preview server falls back to the page for a missing file).
  expect(await (await page.request.get('assets/Tabler-LICENSE.txt')).text()).not.toMatch(/MIT License|Paweł Kuna/);
});

for (const [width, height] of [[360, 640], [375, 667]]) {
  test(`keeps the hole number whole and its word uncut at ${width}×${height}, in 큰 글씨 too: 번 홀, or 번 where 번 홀 cannot fit, never an ellipsis (v25)`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await open(page);
    await page.evaluate(() => document.fonts.ready);
    const word = () => page.locator('#hole-title .hole-u').evaluate((el) => ({ text: el.textContent, cut: el.scrollWidth > el.clientWidth + 0.5 }));
    const whole = () => page.locator('#hole-n').evaluate((el) => el.scrollWidth <= el.clientWidth + 0.5);
    for (let i = 0; i < 4; i++) await next(page).click();
    await expect(page.locator('#hole-n')).toHaveText('5');
    // A one-digit hole reads whole: "5번 홀".
    expect(await word()).toEqual({ text: '번 홀', cut: false });
    for (let i = 0; i < 5; i++) await next(page).click();
    await expect(page.locator('#hole-n')).toHaveText('10');
    const ten = await word();
    expect(ten.cut).toBe(false);
    expect(['번 홀', '번']).toContain(ten.text);
    expect(await whole()).toBe(true);
    // The button still names the hole in full.
    await expect(page.locator('#hole-btn')).toHaveAttribute('aria-label', /^10번 홀, Par \d/);
    // A hole opened from 스코어카드 changes while 기록 is hidden: the words are fitted again when it shows.
    for (const [column, hole] of [[10, '11'], [4, '5']] as const) {
      await tab(page, '스코어카드').click();
      await page.locator(`#scorecard button[data-hole="${column}"]`).click();
      await expect(page.locator('#hole-n')).toHaveText(hole);
      const opened = await word();
      expect(opened.cut, `hole ${hole} from 스코어카드`).toBe(false);
      expect(hole === '5' ? ['번 홀'] : ['번 홀', '번'], `hole ${hole} from 스코어카드`).toContain(opened.text);
    }
    for (let i = 0; i < 5; i++) await next(page).click();
    await expect(page.locator('#hole-n')).toHaveText('10');
    // 큰 글씨: the word may shorten to 번, never further and never cut, and the number stays whole.
    await menu(page);
    await page.getByRole('switch', { name: /큰 글씨/ }).click();
    await closeMenu(page);
    for (const [hole, back] of [['10', 0], ['5', 5]] as const) {
      for (let i = 0; i < back; i++) await page.locator('#prev-hole').click();
      await expect(page.locator('#hole-n')).toHaveText(hole);
      const big = await word();
      expect(big.cut, `큰 글씨 ${hole}`).toBe(false);
      expect(['번 홀', '번'], `큰 글씨 ${hole}`).toContain(big.text);
      expect(await whole(), `큰 글씨 ${hole}`).toBe(true);
    }
  });
}

test('draws the share image in the bundled Pretendard, its weights loaded before the first word (v25)', async ({ page }) => {
  await page.addInitScript(() => {
    const log: string[] = [];
    (window as unknown as { fontLog: string[] }).fontLog = log;
    const load = FontFaceSet.prototype.load;
    FontFaceSet.prototype.load = function (this: FontFaceSet, font: string, text?: string) {
      log.push(`load ${font}`);
      return load.call(this, font, text);
    };
    const fill = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (this: CanvasRenderingContext2D, ...args: Parameters<CanvasRenderingContext2D['fillText']>) {
      log.push(`text ${this.font}`);
      return fill.apply(this, args);
    };
  });
  await open(page);
  await seed(page, SEVEN_HOLES, 5);
  await showCard(page);
  await page.locator('#finish-round').click();
  await page.getByRole('button', { name: '그대로 마치기' }).click();
  await page.locator('#sum-card[data-state="ready"]').waitFor();
  const log = await page.evaluate(() => (window as unknown as { fontLog: string[] }).fontLog);
  const texts = log.filter((line) => line.startsWith('text '));
  expect(texts.length).toBeGreaterThan(10);
  // Every word on the image in Pretendard, as on the page (a weight of 400 serializes as no weight).
  for (const line of texts) expect(line).toMatch(/^text (?:\d{3} )?[\d.]+px ["']?Pretendard/);
  // Each weight it draws in was asked for before the first word.
  const before = log.slice(0, log.findIndex((line) => line.startsWith('text '))).filter((line) => line.startsWith('load ')).join(' | ');
  for (const weight of new Set(texts.map((line) => /^text (\d{3}) /.exec(line)?.[1] ?? '400'))) expect(before, `weight ${weight}`).toMatch(new RegExp(`load ${weight} [\\d.]+px ["']?Pretendard`));
});

/* ---------- v26: 스코어카드 | 분석, and a cue wherever 스코어카드 and 지난 라운드 scroll ---------- */

/** The 스코어카드 | 분석 switch's two choices (a radio group, so the tab bar keeps the only tab named 스코어카드). */
const pane = (page: Page, name: '스코어카드' | '분석') => page.getByRole('radiogroup', { name: '스코어카드 보기' }).getByRole('radio', { name, exact: true });
/** The fade at the bottom of a scrolling view, as drawn. */
const cueOf = (page: Page, view: string) => page.locator(view).evaluate((el) => getComputedStyle(el, '::after').opacity);
/** Whether a view can scroll further down from where it is. */
const moreBelow = (page: Page, view: string) => page.locator(view).evaluate((el) => el.scrollHeight - el.clientHeight - el.scrollTop > 4);

for (const [width, height] of [[360, 640], [375, 553], [390, 844]] as const) {
  test.describe(`스코어카드 | 분석 on a ${width}×${height} phone (v26)`, () => {
    test.use({ viewport: { width, height }, isMobile: true, hasTouch: true });

    // v52 (the user's call): the switch's row holds 라운드 마치기 at its right end, its tabs as wide as their words.
    test('shows the switch’s row on the cards’ edges without scrolling, its tabs as wide as their words and 라운드 마치기 at its right end, and 분석 opens the analysis at its top', async ({ page }) => {
      await open(page);
      await seed(page, SEVEN_HOLES, 5);
      await tab(page, '스코어카드').tap();
      await settled(page);
      const sw = await spanOf(page, '#sc-row');
      const sheet = await spanOf(page, '#sc-sheet');
      const bar = await spanOf(page, '#views');
      // On screen before any scrolling, above the tab bar, on the cards' edges (the 16px grid).
      expect(await page.locator('#card-view').evaluate((el) => el.scrollTop)).toBe(0);
      expect(sw.y).toBeGreaterThanOrEqual(0);
      expect(sw.y + sw.height).toBeLessThanOrEqual(bar.y);
      within1px(sw.x, 16, 'switch row, left');
      within1px(sw.x, sheet.x, 'switch row on the card, left');
      within1px(endOf(sw), endOf(sheet), 'switch row on the card, right');
      // The two tabs as wide as their words, 스코어카드 on the card's content edge and 라운드 마치기 on the other, on one
      // midline and pressed off the tabs: the rule of 기록's card row (v51). Each tab a 48px target.
      const halves = await spansOf(page, '#sc-switch [role="radio"]');
      expect(halves).toHaveLength(2);
      await expectTabRow(page, { tabs: '#sc-switch [role="radio"]', first: '#sc-pick-card', action: '#finish-top', edge: await contentOf(page, '#sc-sheet') }, '스코어카드 | 분석');
      for (const touch of await page.locator('#sc-switch [role="radio"]').evaluateAll((list) => list.map((el) => {
        const r = el.getBoundingClientRect();
        const after = getComputedStyle(el, '::after');
        return r.height + (parseFloat(after.top) < 0 ? -parseFloat(after.top) : 0) + (parseFloat(after.bottom) < 0 ? -parseFloat(after.bottom) : 0);
      }))) {
        expect(touch).toBeGreaterThanOrEqual(48);
      }
      await expect(pane(page, '스코어카드')).toHaveAttribute('aria-checked', 'true');
      await expect(page.locator('#sc-sheet')).toBeVisible();
      await expect(page.locator('#sc-analysis')).toBeHidden();
      // From the bottom of the tables, 분석 shows the analysis from its first heading, under the switch.
      await page.locator('#card-view').evaluate((el) => el.scrollTo(0, el.scrollHeight));
      await pane(page, '분석').tap();
      await expect(pane(page, '분석')).toHaveAttribute('aria-checked', 'true');
      await expect(page.locator('#sc-sheet')).toBeHidden();
      await expect(page.locator('#sc-analysis')).toBeVisible();
      await settled(page);
      const head = await spanOf(page, '#lost-title');
      expect(head.y).toBeGreaterThanOrEqual((await spanOf(page, '#sc-row')).y + sw.height);
      expect(head.y + head.height).toBeLessThanOrEqual(bar.y);
      await expect(page.locator('#analysis .headline')).toContainText('7홀');
      // 라운드 마치기 is still at the end, on the cards' edges.
      await page.locator('#finish-round').scrollIntoViewIfNeeded();
      const finish = await spanOf(page, '#finish-round');
      expect(finish.y + finish.height).toBeLessThanOrEqual(bar.y);
      within1px(finish.x, sw.x, '라운드 마치기, left');
      expect(await page.locator('#card-view').evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
    });
  });
}

/* ---------- v52: 라운드 마치기 at the right end of 스코어카드 | 분석 ---------- */

const NINE_PLAYED = Object.fromEntries(Array.from({ length: 9 }, (_, i) => [i, { driver: 1, approach: 1, putts: 2 }]));

/**
 * v52 (the user's call): 라운드 마치기 at the right end of the 스코어카드 | 분석 row, so a round ends without scrolling
 * to the tables' foot (where the button stays), as 기록's card row holds 되돌리기 (v51). The tabs as wide as their words
 * at its left, the first word on the panel's content edge; the pill on the other content edge, on the tabs' midline,
 * clear of 분석; pressed over 44×48 or more; its words 4.5:1. In both panes, on the 360, 375 and 390 phones and a short
 * one, in 큰 글씨 and not.
 */
for (const [width, height] of [[360, 740], [375, 667], [390, 844], [375, 553]] as const) {
  for (const big of [false, true]) {
    test(`라운드 마치기 stands at the right end of 스코어카드 | 분석 on a ${width}×${height} phone${big ? ' in 큰 글씨' : ''} (v52)`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      if (big) await bigText(page);
      await seed(page, NINE_PLAYED, 8);
      await showCard(page);
      await settled(page);
      for (const [name, panel] of [['스코어카드', '#sc-sheet'], ['분석', '#sc-analysis .box >> nth=0']] as const) {
        if (name === '분석') {
          await pane(page, '분석').click();
          await settled(page);
        }
        const where = `${width}×${height}${big ? ' 큰 글씨' : ''}, ${name}`;
        const box = await spanOf(page, panel);
        const [row, tabs, pill] = [await spanOf(page, '#sc-row'), await spansOf(page, '#sc-switch [role="radio"]'), await spanOf(page, '#finish-top .fin-pill')];
        within1px(row.x, box.x, `${where}: the row on the panel's left edge`);
        within1px(endOf(row), endOf(box), `${where}: the row on the panel's right edge`);
        // The rule of 기록's card row (v51): the first word and the pill on the panel's content edges, one midline.
        await expectTabRow(page, { tabs: '#sc-switch [role="radio"]', first: '#sc-pick-card', action: '#finish-top', edge: await contentOf(page, panel) }, where);
        expect(pill.x, `${where}: clear of 분석`).toBeGreaterThanOrEqual(endOf(tabs[1]) - 0.5);
        // A 32px pill in v52; since v56 (the user's pick of 시안 C) a 40px key, as tall as 파 수정 (v57: beside tabs now).
        expect(pill.height, `${where}: a 40px key`).toBe(40);
        const area = await pressArea(page, '#finish-top');
        expect(area.width, `${where}: wide enough to press`).toBeGreaterThanOrEqual(44);
        expect(area.height, `${where}: tall enough to press`).toBeGreaterThanOrEqual(48);
        expect(await page.locator('#finish-top .fin-pill').evaluate((el) => el.scrollWidth - el.clientWidth), `${where}: words whole`).toBeLessThanOrEqual(0);
        const [words] = await contrastOf(page, [{ sel: '#finish-top .fin-pill', min: 4.5, unders: await underCard(page) }]);
        expect(words.ratio, `${where}: ${words.nothing ? 'nothing read under it' : 'not found'}`).not.toBeNull();
        expect(words.ratio!, `${where}: its words`).toBeGreaterThanOrEqual(4.5);
        expect(await layoutFaults(page, '#sc-row'), where).toEqual([]);
      }
    });
  }
}

test('라운드 마치기 at the row\'s end asks the same quick check as the one at the foot, and takes its focus back (v52)', async ({ page }) => {
  await open(page);
  await seed(page, NINE_PLAYED, 8);
  await showCard(page);
  const top = page.locator('#finish-top');
  await expect(top).toHaveRole('button');
  await expect(top).toHaveAccessibleName('라운드 마치기');
  // The foot's button keeps its role and its exact name too: two buttons share it now, so the checks find that one by
  // its id (#finish-round) and this keeps the name they used to check for free.
  await expect(page.locator('#finish-round')).toHaveRole('button');
  await expect(page.locator('#finish-round')).toHaveAccessibleName('라운드 마치기');
  // The panel stays at its top: no scrolling to reach it.
  expect(await page.locator('#card-view').evaluate((el) => el.scrollTop)).toBe(0);
  await top.click();
  await expect(page.locator('#check-title')).toHaveText('9홀 라운드로 마칠까요?');
  await expect(page.locator('#check-sub')).toHaveText('새별 9홀을 모두 기록했어요. 레이크는 기록이 없어요.');
  // Closed with no choice, focus is back on it.
  await page.keyboard.press('Escape');
  await expect(page.locator('#check')).toBeHidden();
  await expect(top).toBeFocused();
  await top.click();
  await page.getByRole('button', { name: '9홀 라운드로 마치기' }).click();
  await expect(page.locator('#summary')).toBeVisible();
  await expect(page.locator('#sum-title')).toHaveText('9홀 라운드 요약');
  await page.getByRole('button', { name: '요약 닫기' }).click();
  await expect(top).toBeFocused();
  // On 분석 too.
  await pane(page, '분석').click();
  await expect(top).toBeVisible();
  await top.click();
  await expect(page.locator('#check-title')).toHaveText('9홀 라운드로 마칠까요?');
});

// At 200% (a 390px phone's 195px) the row cannot hold the tabs and the pill: the pill goes to a second line under the
// tabs, at the row's right end, whole and pressed over 44 ÷ 2 (v48's measure). In a wider type, whole wherever it goes.
test.describe('라운드 마치기 on a screen zoomed to 200% and in a wider type (v52)', () => {
  test.use({ bypassCSP: true });
  for (const [width, height, big, wider] of [[195, 422, false, false], [195, 422, true, false], [360, 740, false, true]] as const) {
    test(`at ${width}×${height}${big ? ' in 큰 글씨' : ''}${wider ? ' in a wider type' : ''}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      if (big) await bigText(page);
      await seed(page, NINE_PLAYED, 8);
      if (wider) await page.addStyleTag({ content: WIDER });
      await showCard(page);
      await settled(page);
      const tabs = await spansOf(page, '#sc-switch [role="radio"]');
      const pill = await spanOf(page, '#finish-top .fin-pill');
      if (width < 300) expect(pill.y, 'on a second line under the tabs').toBeGreaterThanOrEqual(Math.max(...tabs.map((t) => t.y + t.height)) - 0.5);
      else expect(pill.x, 'clear of 분석').toBeGreaterThanOrEqual(endOf(tabs[1]) - 0.5);
      expect(await page.locator('#finish-top .fin-pill').evaluate((el) => el.scrollWidth - el.clientWidth), 'words whole').toBeLessThanOrEqual(0);
      const area = await pressArea(page, '#finish-top');
      expect(Math.min(area.width, area.height)).toBeGreaterThanOrEqual(width < 300 ? 22 : 44);
      expect(await layoutFaults(page, '#sc-row')).toEqual([]);
      expect(await page.locator('#card-view').evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
    });
  }
});

test('the 스코어카드 | 분석 switch is a radio group: arrows choose, the choice stays across tabs, and 파 수정 steps aside on 분석 (v26)', async ({ page }) => {
  await open(page);
  await seed(page, SEVEN_HOLES, 5);
  await showCard(page);
  const card = pane(page, '스코어카드');
  const analysis = pane(page, '분석');
  await expect(card).toHaveAttribute('tabindex', '0');
  await expect(analysis).toHaveAttribute('tabindex', '-1');
  await card.focus();
  await page.keyboard.press('ArrowRight');
  await expect(analysis).toBeFocused();
  await expect(analysis).toHaveAttribute('aria-checked', 'true');
  await expect(card).toHaveAttribute('aria-checked', 'false');
  await expect(analysis).toHaveAttribute('tabindex', '0');
  await expect(page.locator('#sc-analysis')).toBeVisible();
  await expect(page.locator('#sc-sheet')).toBeHidden();
  // 파 수정 belongs to the tables: it steps aside on 분석.
  await expect(page.locator('#edit-par')).toBeHidden();
  await page.keyboard.press('ArrowRight');
  await expect(card).toBeFocused();
  await expect(card).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('#edit-par')).toBeVisible();
  // 파 수정 on, then 분석: it ends there, and the tables come back as they were.
  await page.locator('#edit-par').click();
  await expect(page.locator('#edit-par')).toHaveText('완료');
  await analysis.click();
  await card.click();
  await expect(page.locator('#edit-par')).toHaveText('파 수정');
  await expect(page.locator('#edit-hint')).toBeHidden();
  // The choice stays while the other tabs are used, as the view does.
  await analysis.click();
  await tab(page, '기록').click();
  await tab(page, '스코어카드').click();
  await expect(analysis).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('#sc-analysis')).toBeVisible();
  // A hole opened from the analysis' tables is still a tap away: 스코어카드 shows them again.
  await card.click();
  await expect(page.locator('#scorecard button[data-hole="4"]')).toBeVisible();
});

test('a soft fade at the bottom says 스코어카드 and 지난 라운드 have more below, only while they do (v26)', async ({ page }) => {
  const seen = new Set<boolean>();
  const check = async (view: string, what: string) => {
    const more = await moreBelow(page, view);
    seen.add(more);
    await expect.poll(() => cueOf(page, view), what).toBe(more ? '1' : '0');
  };
  // A short phone: the tables run under the tab bar, then end.
  await page.setViewportSize({ width: 375, height: 553 });
  await open(page);
  await seed(page, SEVEN_HOLES, 5);
  await showCard(page);
  await check('#card-view', '스코어카드 at its top');
  expect(await moreBelow(page, '#card-view')).toBe(true);
  await page.locator('#card-view').evaluate((el) => el.scrollTo(0, el.scrollHeight));
  await check('#card-view', '스코어카드 at its end');
  expect(await moreBelow(page, '#card-view')).toBe(false);
  await pane(page, '분석').click();
  await check('#card-view', '분석 at its top');
  await page.locator('#card-view').evaluate((el) => el.scrollTo(0, el.scrollHeight));
  await check('#card-view', '분석 at its end');
  // A tall phone and a new round: 분석 and 지난 라운드 fit, so no fade.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => localStorage.clear());
  await open(page);
  await showCard(page);
  await pane(page, '분석').click();
  await check('#card-view', 'an empty 분석');
  expect(await moreBelow(page, '#card-view')).toBe(false);
  await tab(page, '지난 라운드').click();
  await check('#hist-view', 'an empty 지난 라운드');
  expect(seen).toEqual(new Set([true, false]));
});

/* ---------- v28: 그린까지 in 기본, split into 세컨 and 어프로치 in 상세 ---------- */

/** 상세, with its one-time tip put away by a tap on it. */
async function detailMode(page: Page) {
  await page.getByRole('button', { name: '상세', exact: true }).click();
  const tip = page.locator('#split-tip');
  if (await tip.isVisible()) await tip.click();
  await expect(tip).toBeHidden();
}

/** Writes the round's holes as given (split fields and details too) and reloads on hole `current`. */
async function seedHoles(page: Page, holes: Record<number, Record<string, unknown>>, current: number) {
  await page.evaluate(([key, list, at]) => {
    const r = JSON.parse(localStorage.getItem(key as string)!);
    for (const [i, v] of Object.entries(list as Record<string, Record<string, unknown>>)) Object.assign(r.holes[Number(i)], v);
    r.current = at;
    r.lastEdited = Date.now();
    localStorage.setItem(key as string, JSON.stringify(r));
  }, [STORAGE_KEY, holes, current] as const);
  await page.reload();
  await expect(page.locator('#entry')).toBeVisible();
}

const visibleNames = (page: Page) => page.locator('#clubs .club:visible .club-name');

test('기본 counts the shots to the green as 그린까지, and 상세 shows them as 세컨 and 어프로치, 티샷 first on a par 3 (v28)', async ({ page }) => {
  await open(page);
  await expect(visibleNames(page)).toHaveText(['드라이버', '그린까지', '퍼터']);
  await tap(page, 'approach');
  await expect(page.locator('#undo-said')).toHaveText('그린까지 +1');
  await expect(page.locator('#announce')).toHaveText('1번 홀 그린까지 1, 1타');
  await expect(page.locator('#count-label-approach')).toHaveText('그린까지 1');
  await longPress(page, 'approach');
  await expect(page.locator('#np-title')).toHaveText('그린까지 몇 번 쳤나요?');
  await page.keyboard.press('Escape');
  await detailMode(page);
  await expect(visibleNames(page)).toHaveText(['드라이버', '세컨', '어프로치', '퍼터']);
  for (const key of KEYS.상세) {
    await expect(page.locator(`.club-${key} .plus`)).toHaveAttribute('aria-label', `${LABEL[key]} 하나 더하기`);
    await expect(page.locator(`.club-${key} .minus`)).toHaveAttribute('aria-label', `${LABEL[key]} 하나 빼기`);
  }
  await expect(page.locator('.club-approach')).toBeHidden();
  // Hole 4 of Everis 새별 is a par 3: the tee shot is rarely a driver there.
  await pickHole(page, 3);
  await expect(visibleNames(page)).toHaveText(['티샷', '세컨', '어프로치', '퍼터']);
  await page.getByRole('button', { name: '기본', exact: true }).click();
  await expect(visibleNames(page)).toHaveText(['티샷', '그린까지', '퍼터']);
});

test('세컨 ± changes 그린까지 alone, 어프로치 ± changes both, and a hole from 기본 says so quietly until 세컨 or 어프로치 first changes (v28)', async ({ page }) => {
  await open(page);
  await tap(page, 'approach', 2);
  expect((await stored(page)).holes[0]).not.toHaveProperty('short');
  await detailMode(page);
  // Recorded in 기본: all of it shows as 세컨, and 어프로치 says where it came from instead of a 0.
  await expect(count(page, 'second')).toHaveText('2');
  await expect(page.locator('.club-short .from-basic')).toBeVisible();
  await expect(count(page, 'short')).toBeHidden();
  await expect(page.locator('#count-label-short')).toHaveText('어프로치 0, 기본에서 기록');
  await expect(page.locator('#count-label-second')).toHaveText('세컨 2, 기본에서 기록');
  // A tap on 드라이버 is no word on the split.
  await tap(page, 'driver');
  await expect(page.locator('.club-short .from-basic')).toBeVisible();
  // The first change to 어프로치 records the split: 2 were 세컨, this one an 어프로치.
  await page.getByRole('button', { name: '어프로치 하나 더하기' }).click();
  await expect(page.locator('.club-short .from-basic')).toBeHidden();
  await expect(count(page, 'short')).toHaveText('1');
  await expect(count(page, 'second')).toHaveText('2');
  await expect(page.locator('#undo-said')).toHaveText('어프로치 +1');
  expect((await stored(page)).holes[0]).toMatchObject({ driver: 1, approach: 3, short: 1 });
  await expect(page.locator('#hole-strokes')).toHaveText('4');
  // 세컨 − takes a 세컨, and 되돌리기 brings it back.
  await page.getByRole('button', { name: '세컨 하나 빼기' }).click();
  expect((await stored(page)).holes[0]).toMatchObject({ approach: 2, short: 1 });
  await expect(page.locator('#undo-said')).toHaveText('세컨 −1');
  await page.locator('#undo').click();
  expect((await stored(page)).holes[0]).toMatchObject({ approach: 3, short: 1 });
  // A long press sets a part straight away.
  await longPress(page, 'short');
  await expect(page.locator('#np-title')).toHaveText('어프로치 몇 번 쳤나요?');
  await page.getByRole('button', { name: '2번', exact: true }).click();
  expect((await stored(page)).holes[0]).toMatchObject({ approach: 4, short: 2 });
  await expect(page.locator('#undo-said')).toHaveText('어프로치 2로');
  // 기본's 그린까지 on the split hole: its − takes 세컨 first, then 어프로치, so it never drops below 어프로치.
  await page.getByRole('button', { name: '기본', exact: true }).click();
  await expect(count(page, 'approach')).toHaveText('4');
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: '그린까지 하나 빼기' }).click();
  expect((await stored(page)).holes[0]).toMatchObject({ approach: 1, short: 1 });
  await detailMode(page);
  await expect(count(page, 'second')).toHaveText('0');
  await expect(count(page, 'short')).toHaveText('1');
  await expect(page.locator('.club-second .minus')).toBeDisabled();
});

test('the middle count stops at 15 with 세컨 and 어프로치 together (v28)', async ({ page }) => {
  await open(page);
  await seedHoles(page, { 0: { driver: 1, approach: 15, short: 5 } }, 0);
  await detailMode(page);
  await expect(page.locator('.club-second .plus')).toBeDisabled();
  await expect(page.locator('.club-short .plus')).toBeDisabled();
  await expect(page.locator('.club-second .minus')).toBeEnabled();
});

test('상세 says once what 세컨 and 어프로치 are: a tap on the tip puts it away for good, records nothing and never moves the card (v28)', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await open(page);
  const tip = page.locator('#split-tip');
  await expect(tip).toBeHidden();
  await page.getByRole('button', { name: '상세', exact: true }).click();
  await expect(tip).toBeVisible();
  await expect(tip).toHaveAttribute('role', 'note');
  await expect(tip.locator('dt')).toHaveText(['세컨', '어프로치']);
  await expect(tip.locator('dd')).toHaveText(['그린을 향한 샷, 레이업 포함', '그린 주변 짧은 샷, 벙커샷 포함']);
  await atRest(page);
  // Over the four capsules' middle, inside the card's content edges.
  const box = await rect(page, '#split-tip');
  const first = await rect(page, '.club-driver .pill');
  const last = await rect(page, '.club-putts .pill');
  expectAligned(midY(box), midY(first), 'tip on the capsules’ midline');
  expectAligned(box.x, first.x, 'tip from the content edge');
  expectAligned(box.x + box.width, last.x + last.width, 'tip to the content edge');
  const sheet = await rect(page, '#sheet');
  const close = await rect(page, '#split-tip-close');
  expect(Math.min(close.width, close.height), '× target').toBeGreaterThanOrEqual(44);
  // A tap on its words puts it away and presses nothing under it.
  await tip.click({ position: { x: 24, y: box.height / 2 } });
  await expect(tip).toBeHidden();
  await expect(page.locator('#announce')).toHaveText('세컨과 어프로치 설명을 닫았어요');
  expect((await stored(page)).holes[0]).toMatchObject({ driver: 0, approach: 0, putts: 0 });
  expect((await prefsOf(page)).split).toBe(true);
  expect(await rect(page, '#sheet')).toEqual(sheet);
  // Gone for good: not on the next visit to 상세, nor after a reload.
  await page.getByRole('button', { name: '기본', exact: true }).click();
  await page.getByRole('button', { name: '상세', exact: true }).click();
  await expect(tip).toBeHidden();
  await page.reload();
  await page.getByRole('button', { name: '상세', exact: true }).click();
  await expect(tip).toBeHidden();
});

test('the tip also goes with its × (focus moves on to 세컨) or with a first stroke on 세컨 or 어프로치, which counts (v28)', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: '상세', exact: true }).click();
  await page.locator('#split-tip-close').click();
  await expect(page.locator('#split-tip')).toBeHidden();
  await expect(page.locator('#lbl-second')).toBeFocused();
  // A fresh start, and a stroke this time.
  await page.evaluate((key) => localStorage.setItem(key, JSON.stringify({ ...JSON.parse(localStorage.getItem(key)!), split: undefined })), PREFS_KEY);
  await page.reload();
  await page.getByRole('button', { name: '상세', exact: true }).click();
  await expect(page.locator('#split-tip')).toBeVisible();
  // The + glyph at the top of the half, which the tip leaves in view (on shorter capsules it covers the half's middle).
  const plus = page.getByRole('button', { name: '세컨 하나 더하기' });
  await plus.click({ position: { x: (await plus.boundingBox())!.width / 2, y: 12 } });
  await expect(page.locator('#split-tip')).toBeHidden();
  await expect(count(page, 'second')).toHaveText('1');
  expect((await prefsOf(page)).split).toBe(true);
});

test('세컨’s panel shows the middle count’s first shots and 어프로치’s the rest, one list underneath, with 어프로치’s own chips (v28)', async ({ page }) => {
  await open(page);
  await detailMode(page);
  await page.getByRole('button', { name: '세컨 하나 더하기' }).click();
  await page.getByRole('button', { name: '세컨 하나 더하기' }).click();
  await page.getByRole('button', { name: '어프로치 하나 더하기' }).click();
  await page.locator('#lbl-second').click();
  await expect(page.locator('#shot-panel')).toBeVisible();
  await expect(page.locator('#sp-club')).toHaveText('세컨');
  await expect(page.locator('#sp-help')).toHaveText('그린을 향한 샷, 레이업 포함');
  await expect(page.locator('#sp-shots button')).toHaveText(['1', '2']);
  await expect(page.locator('#sp-shot')).toHaveText('2번째 샷');
  await page.getByRole('button', { name: '온그린', exact: true }).click();
  await page.keyboard.press('Escape');
  await page.locator('#lbl-short').click();
  await expect(page.locator('#sp-club')).toHaveText('어프로치');
  await expect(page.locator('#sp-help')).toHaveText('그린 주변 짧은 샷, 벙커샷 포함');
  await expect(page.locator('#sp-shots')).toBeHidden();
  await expect(page.locator('#sp-chips button:visible .sp-lbl')).toHaveText(['좌', '붙음', '우', '길게', '짧게', '칩인', '뒤땅/토핑']);
  await page.getByRole('button', { name: '붙음', exact: true }).click();
  await expect(page.getByRole('button', { name: '붙음', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape');
  expect((await stored(page)).holes[0]).toMatchObject({ approach: 3, short: 1, tags: { approach: [null, 'green', 'close'] } });
  for (const key of ['second', 'short']) await expect(numberOf(page, key)).toHaveClass(/tagged/);
  // 기본's 그린까지 shows all three: 붙음, not one of its chips, shows on its shot so it can be seen and cleared.
  await page.getByRole('button', { name: '기본', exact: true }).click();
  await numberOf(page, 'approach').click();
  await expect(page.locator('#sp-shots button')).toHaveText(['1', '2', '3']);
  await expect(page.getByRole('button', { name: '붙음', exact: true })).toBeVisible();
  await page.locator('#sp-shots button[data-shot="1"]').click();
  await expect(page.getByRole('button', { name: '붙음', exact: true })).toBeHidden();
  await expect(page.getByRole('button', { name: '온그린', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape');
});

test('분석 adds 세컨 and 어프로치 under 그린까지 for the split holes only, with their greens in regulation and up and downs; the summary its 업앤다운 (v28)', async ({ page }) => {
  await open(page);
  // Hole 1 in 기본; holes 2–4 split: on in two with no 어프로치, an 어프로치 and one putt, two 어프로치 and two putts.
  await seedHoles(page, {
    0: { driver: 1, approach: 2, putts: 2 },
    1: { driver: 1, approach: 1, putts: 2, short: 0 },
    2: { driver: 1, approach: 3, putts: 1, short: 1 },
    3: { driver: 1, approach: 2, putts: 2, short: 2 },
  }, 4);
  await showCard(page);
  await page.getByRole('radio', { name: '분석', exact: true }).click();
  await expect(page.locator('#lost-bars li > span:first-child')).toHaveText(['티샷', '그린까지', '세컨', '어프로치', '퍼트', '벌타']);
  await expect(page.locator('#lost-bars li.part .v')).toHaveText(['+0', '+3']);
  await expect(page.locator('#lost-split')).toHaveText('세컨과 어프로치는 상세로 나눈 3홀만, 세컨 Par−3번과 어프로치 0번을 기준으로 셌어요.');
  const split = page.locator('#analysis .metrics.split');
  await expect(split.locator('dt')).toHaveText(['나눈 홀', '그린 적중', '업앤다운']);
  // A percent only from three (v29): 1/3 is 33%, 1/2 stays a count.
  await expect(split.locator('dd')).toHaveText(['3/4', '1/333%', '1/2']);
  // The bars already say what 세컨 and 어프로치 lost, so 정리 does not repeat it on the page (v29); the report still does.
  await expect(page.locator('#analysis')).not.toContainText('상세로 나눈 3홀에서');
  await page.locator('#finish-round').click();
  await page.getByRole('button', { name: '그대로 마치기' }).click();
  await expect(page.locator('#sum-stats dt').last()).toHaveText('업앤다운');
  await expect(page.locator('#sum-stats dd').last()).toHaveText('1/2');
  await expect(page.locator('#sum-insight')).toHaveText('타수를 가장 많이 잃은 곳 그린까지 +4');
});

test('말로 입력 sets 세컨 and 어프로치 by their own words and 그린까지 the whole count, never both in one line (v28)', async ({ page }) => {
  await open(page);
  await say(page, '드라이버 하나 세컨 하나 어프로치 둘 퍼터 하나');
  await expect(page.locator('#voice')).toBeHidden();
  expect((await stored(page)).holes[0]).toMatchObject({ driver: 1, approach: 3, short: 2, putts: 1 });
  await expect(page.locator('#undo-said')).toHaveText('1번 홀');
  await expect(page.locator('#undo')).toHaveAccessibleName(`1번 홀 ${LABEL.driver} 1 · 세컨 1 · 어프로치 2 · ${LABEL.putts} 1 되돌리기`);
  // 그린까지 sets the whole count; one less is a 세컨.
  await say(page, '그린까지 둘');
  expect((await stored(page)).holes[0]).toMatchObject({ approach: 2, short: 2 });
  await expect(page.locator('#undo-said')).toHaveText('그린까지 2');
  await say(page, '그린까지 셋 어프로치 하나');
  await expect(page.locator('#vc-error')).toHaveText('그린까지와 세컨·어프로치는 따로 말해 주세요. 바꾼 것은 없어요.');
  expect((await stored(page)).holes[0]).toMatchObject({ approach: 2, short: 2 });
  // In 상세 the example says the parts (v39: 상세's tab closes 음성; 음성 opens it again from 상세).
  await detailMode(page);
  await expect(page.locator('#voice')).toBeHidden();
  await openVoice(page);
  await expect(page.locator('#vc-example')).toHaveText('예: 드라이버 하나 세컨 하나 어프로치 하나 퍼터 둘 다음 홀');
});

for (const [width, height] of [[390, 844], [375, 553], [360, 640]]) {
  test.describe(`세컨 and 어프로치 in sunlight and in 큰 글씨 on a ${width}×${height} phone (v28)`, () => {
    test.use({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

    test('the tip, 기본에서 기록 and the four names stand out from what is under them', async ({ page }) => {
      await open(page);
      await tap(page, 'approach');
      await page.getByRole('button', { name: '상세', exact: true }).tap();
      await atRest(page);
      await settled(page);
      // v39: the card is glass over the painted course ('paint', as in the sunlight checks); 드라이버 and 퍼터 are icons,
      // read as graphics (3:1), 세컨 and 어프로치 by name. v52: where 상세 paints no ground (the short phones), on the
      // page's own: 'paint' read nothing there and passed.
      const card = await underCard(page);
      const found = await contrastOf(page, [
        { sel: '#split-tip dt', min: 4.5, unders: card }, { sel: '#split-tip dd', min: 4.5, unders: card },
        ...['#lbl-second .lbl-in', '#lbl-short .lbl-in'].map((sel) => ({ sel, min: 4.5, unders: card })),
        { sel: '.club-short .from-basic', min: 4.5, unders: card, also: ['.club-short .plus'] },
        { sel: '.club-short .from-basic', min: 4.5, unders: card, also: ['.club-short .minus'] },
      ]);
      for (const r of found) {
        expect(r.ratio, `${r.sel}: ${r.nothing ? 'nothing read under it' : 'not found'}`).not.toBeNull();
        expect(r.size, r.sel).toBeGreaterThanOrEqual(13);
        expect(r.ratio!, r.sel).toBeGreaterThanOrEqual(r.min);
      }
      for (const r of await contrastOf(page, ['#lbl-driver .lbl-in > svg', '#lbl-putts .lbl-in > svg'].map((sel) => ({ sel, min: 3, unders: card })))) {
        expect(r.ratio, `${r.sel}: ${r.nothing ? 'nothing read under it' : 'not found'}`).not.toBeNull();
        expect(r.ratio!, r.sel).toBeGreaterThanOrEqual(3);
      }
      // 기본에서 기록 keeps clear of the + and − it sits between.
      await page.locator('#split-tip').tap();
      await atRest(page);
      const [plus, note, minus] = await Promise.all(['.club-short .plus span', '.club-short .from-basic', '.club-short .minus span'].map((s) => rect(page, s)));
      expect(note.y - (plus.y + plus.height), 'clear of +').toBeGreaterThanOrEqual(1);
      expect(minus.y - (note.y + note.height), 'clear of −').toBeGreaterThanOrEqual(1);
      expect(note.width).toBeLessThanOrEqual((await rect(page, '.club-short .pill')).width);
    });

    test('큰 글씨 keeps 어프로치’s chips whole inside its panel, and 상세 still fits without scrolling', async ({ page }) => {
      await open(page);
      await page.evaluate((key) => localStorage.setItem(key, JSON.stringify({ ...JSON.parse(localStorage.getItem(key) ?? '{}'), big: true, split: true })), PREFS_KEY);
      await page.reload();
      await expect(page.locator('body')).toHaveClass(/big/);
      await page.getByRole('button', { name: '상세', exact: true }).tap();
      await atRest(page);
      expect(await page.locator('#sheet').evaluate((el) => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(1);
      expect(await sideScroll(page)).toBe(0);
      // v39: 세컨 and 어프로치 by name, whole; 드라이버 and 퍼터 as icons inside their chips.
      for (const key of ['second', 'short']) {
        expect(await page.locator(`#name-${key}`).evaluate((el) => el.scrollWidth - el.clientWidth), `${key} name whole`).toBeLessThanOrEqual(0);
      }
      for (const key of ['driver', 'putts']) {
        const [chip, icon] = [await rect(page, `#lbl-${key} .lbl-in`), await rect(page, `#lbl-${key} .lbl-in > svg`)];
        expect(icon.x, `${key} icon inside its chip`).toBeGreaterThanOrEqual(chip.x);
        expect(icon.x + icon.width, `${key} icon inside its chip`).toBeLessThanOrEqual(chip.x + chip.width);
      }
      await numberOf(page, 'short').tap();
      await expect(page.locator('#shot-panel')).toBeVisible();
      const panel = await rect(page, '#shot-panel');
      for (const chip of await page.locator('#sp-chips button:visible').all()) {
        const b = (await chip.boundingBox())!;
        expect(b.x).toBeGreaterThanOrEqual(panel.x);
        expect(b.x + b.width).toBeLessThanOrEqual(panel.x + panel.width + 0.5);
        expect(await chip.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
      }
    });
  });
}

/* ---------- v29: the first design clean-up (no version or maker link on the product, one voice, findings first) ---------- */

test('shows no version or maker link on the product: the version only in 앱 정보, the picker’s way home a quiet 홈 (v29)', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#picker')).toBeVisible();
  await expect(page.locator('#picker .pk-brand')).not.toContainText(/v\d+/);
  // No link out of the product on the picker (v37: 홈 stays in the app; the first visit has none).
  await expect(page.locator('#picker a[href="../../"]')).toHaveCount(0);
  await expect(page.locator('#picker-home')).toBeHidden();
  await page.getByRole('button', { name: '이 코스로 시작' }).click();
  await expect(page.locator('#app-version')).toHaveCount(0);
  await expect(page.locator('#entry')).not.toContainText(/v\d+/);
  await menu(page, '앱 정보');
  await expect(page.locator('#mp-about')).toContainText('Fairway Note v64');
});

test('분석 says what was lost first, keeps how it counts behind ⓘ, and speaks one voice (v29)', async ({ page }) => {
  await open(page);
  // Holes 1–3 recorded: 그린까지 over twice (+2), a 3-putt, an OB.
  await seedHoles(page, { 0: { driver: 1, approach: 2, putts: 3 }, 1: { driver: 1, approach: 2, putts: 2, ob: 1 }, 2: { driver: 1, approach: 2, putts: 2 } }, 3);
  await showCard(page);
  await page.getByRole('radio', { name: '분석', exact: true }).click();
  await expect(page.locator('#lost-note')).toHaveText('그린까지에서 2타 잃었어요.');
  // Each bar fills its track by its share of the scale, max(most, 3): 그린까지 2 of 3 (v29: the tab bar's 4-column
  // .bar grid had squeezed every fill into a quarter of its track, so +4 of 4 drew 23%).
  const shares = await page.locator('#lost-bars li').evaluateAll((lis) => lis.map((li) => {
    const track = li.querySelector('.bar')!.getBoundingClientRect();
    const fill = li.querySelector('.bar i')!.getBoundingClientRect();
    return `${li.firstElementChild!.textContent} ${Math.round((fill.width / track.width) * 100)}%`;
  }));
  expect(shares).toEqual(['티샷 0%', '그린까지 67%', '퍼트 33%', '벌타 33%']);
  const how = page.locator('#lost-how');
  await expect(how).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#lost-method')).toBeHidden();
  await how.click();
  await expect(how).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#lost-method')).toContainText('티샷 1번, 그린까지 Par−3번, 퍼트 2번');
  // 정리 says only what the tiles and bars do not: the 3-putt and the OB, in 해요체.
  await expect(page.locator('#analysis .insights li')).toHaveText([/^3퍼트 이상이 1홀 있어요\./, /^OB 1회로 벌타 1타가 더해졌어요\./]);
  await expect(page.locator('#card-view')).not.toContainText(/습니다|입니다/);
  // Back under three holes (hole 3 cleared in 기록), the ⓘ goes and the box it opened closes with it.
  await showEntry(page);
  await page.locator('#prev-hole').click();
  await expect(page.locator('#hole-n')).toHaveText('3');
  for (const key of ['driver', 'approach', 'putts']) {
    await atRest(page);
    await longPress(page, key);
    await page.getByRole('button', { name: '0번', exact: true }).click();
    await expect(count(page, key)).toHaveText('0');
  }
  await showCard(page);
  await expect(page.locator('#lost-note')).toHaveText('1홀 더 기록하면 어디서 타수를 잃었는지 보여요.');
  await expect(how).toBeHidden();
  await expect(page.locator('#lost-how-box')).toBeHidden();
});

test('hides tiles of nothing and percents of fewer than three, and leads the summary with where the round lost most (v29)', async ({ page }) => {
  await open(page);
  // Two holes, no mulligan, no penalty, one tee result, nothing on the back nine.
  await seedHoles(page, { 0: { driver: 1, approach: 2, putts: 2 }, 1: { driver: 1, approach: 1, putts: 2 } }, 2);
  await seedTee(page);
  await showCard(page);
  await page.getByRole('radio', { name: '분석', exact: true }).click();
  const dts = page.locator('#analysis .metrics dt');
  await expect(dts.filter({ hasText: '멀리건' })).toHaveCount(0);
  await expect(dts.filter({ hasText: '벌타' })).toHaveCount(0);
  await expect(page.locator('#analysis .metrics div', { hasText: '그린 적중' }).locator('dd')).toHaveText('1/2');
  await page.locator('#finish-round').click();
  await page.getByRole('button', { name: '그대로 마치기' }).click();
  const stats = page.locator('#sum-stats');
  await expect(stats.locator('dt').filter({ hasText: '벌타' })).toHaveCount(0);
  await expect(page.locator('#sum-holes ol')).toHaveCount(1);
  await expect(page.locator('#sum-holes .sum .sr-only')).toHaveText([/^전반 9타, 파 대비 /]);
  await expect(stats.locator('div', { hasText: '페어웨이 안착' }).locator('dd')).toHaveText('1/1');
  const insight = (await page.locator('#sum-insight').boundingBox())!;
  const marks = (await page.locator('#sum-marks').boundingBox())!;
  expect(insight.y + insight.height).toBeLessThanOrEqual(marks.y);
});

/** Gives hole 1 a 페어웨이 tee result, as 상세's pad would. */
async function seedTee(page: Page) {
  await page.evaluate((key) => {
    const r = JSON.parse(localStorage.getItem(key)!);
    r.holes[0].tags = { driver: ['fairway'] };
    localStorage.setItem(key, JSON.stringify(r));
  }, STORAGE_KEY);
  await page.reload();
  await expect(page.locator('#entry')).toBeVisible();
}

test.describe('the badge and the hole line on small phones (v29)', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

  test('says Ace, Par or the score against par (v39), every word clear of the ring, with 큰 글씨 too', async ({ page }) => {
    await open(page);
    // The widest word of each kind: before the first tap, mid-hole, a hole in one, under and over par past the words,
    // v39: Ace and Par in golf's words, every other score against par (the user: long English words broke the badge).
    const cases: [string, Record<string, number>][] = [
      ['Par', { driver: 0, approach: 0, putts: 0 }],
      ['진행', { driver: 1, approach: 1, putts: 0 }],
      ['Ace', { driver: 0, approach: 0, putts: 1 }],
      ['−3', { par: 5, driver: 1, approach: 0, putts: 1 }],
      ['+2', { driver: 1, approach: 3, putts: 2 }],
      ['+3', { driver: 1, approach: 4, putts: 2 }],
      ['+6', { driver: 1, approach: 7, putts: 2 }],
    ];
    for (const big of [false, true]) {
      await page.evaluate(([key, on]) => localStorage.setItem(key as string, JSON.stringify({ ...JSON.parse(localStorage.getItem(key as string) ?? '{}'), big: on })), [PREFS_KEY, big] as const);
      for (const [word, hole] of cases) {
        await seedHoles(page, { 0: { par: 4, ...hole } }, 0);
        await expect(page.locator('#hole-name')).toHaveText(word);
        await atRest(page);
        // The word's box, corners included, keeps half a pixel inside the white ring's inner edge.
        const clear = await page.evaluate(() => {
          const badge = document.getElementById('badge')!;
          const b = badge.getBoundingClientRect();
          const w = document.getElementById('hole-name')!.getBoundingClientRect();
          const r = b.width / 2 - parseFloat(getComputedStyle(badge).borderTopWidth);
          const [cx, cy] = [b.x + b.width / 2, b.y + b.height / 2];
          return r - Math.max(...[[w.left, w.top], [w.right, w.top], [w.left, w.bottom], [w.right, w.bottom]].map(([x, y]) => Math.hypot(x - cx, y - cy)));
        });
        expect(clear, `${word}${big ? ' with 큰 글씨' : ''} clear of the ring`).toBeGreaterThanOrEqual(0.5);
        if (word === 'Ace') {
          // The word is the number (v39: Ace; v29–v38: 홀인원): it shows alone, on the badge's centre line, and is read in full.
          await expect(page.locator('#bmark')).toBeHidden();
          expect(Math.abs(midY(await rect(page, '#hole-name')) - midY(await rect(page, '#badge')))).toBeLessThanOrEqual(1);
          await expect(page.locator('#badge')).toHaveAttribute('aria-label', '이 홀 1타 홀인원');
        } else {
          await expect(page.locator('#bmark')).toBeVisible();
        }
        if (word === '진행') await expect(page.locator('#badge')).toHaveAttribute('aria-label', '이 홀 2타 진행 중');
      }
    }
  });
});

test('375×553 상세 never cuts the line under the hole number with …: the length steps aside instead (v29)', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 553 });
  await open(page);
  await detailMode(page);
  for (let index = 0; index < 18; index += 1) {
    await pickHole(page, index);
    const fits = await page.locator('#hole-sub').evaluate((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      return range.getBoundingClientRect().width <= el.getBoundingClientRect().width + 0.5;
    });
    expect(fits, `hole ${index + 1}: ${await page.locator('#hole-sub').textContent()}`).toBe(true);
  }
});

/* ---------- v30: one design system (opaque surfaces, one rule for what is chosen, three radii, three shadows, six sizes) ---------- */

/** The audit's mid-round state on Everis (seven holes, hole 7 in progress) and three past rounds, as the v28–v30 screenshots use. */
async function seedAudit(page: Page) {
  await page.evaluate(([roundKey, historyKey, prefsKey]) => {
    const PARS = [4, 4, 5, 3, 4, 4, 3, 5, 4, 4, 3, 4, 4, 5, 5, 3, 4, 4];
    const course = { id: 'everis', name: '에버리스 골프리조트', front: '새별', back: '레이크' };
    const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const round = (date: string, scores: Record<string, unknown>[], current: number) => {
      const holes: Record<string, unknown>[] = PARS.map((par) => ({ par, driver: 0, approach: 0, putts: 0, ob: 0, hazard: 0, mulligan: 0, bunker: 0 }));
      scores.forEach((h, i) => (holes[i] = { ...holes[i], ...h }));
      return { version: 1, date, current, holes, lastEdited: Date.now(), course } as Record<string, unknown>;
    };
    const today = new Date();
    const mid = round(iso(today), [
      { driver: 1, approach: 2, putts: 2, tags: { driver: ['fairway'] } },
      { driver: 1, approach: 2, putts: 1, short: 1, tags: { approach: ['green', 'close'] } },
      { driver: 1, approach: 3, putts: 2, ob: 1 },
      { driver: 1, approach: 0, putts: 2 },
      { driver: 2, approach: 1, putts: 3, ob: 1, short: 0 },
      { driver: 1, approach: 2, putts: 2 },
      { driver: 1, approach: 1, putts: 0, short: 0 },
    ], 6);
    const past = [0, 1, 2].map((k) => {
      const d = new Date(today.getTime() - (k + 3) * 86400000);
      const r = round(iso(d), PARS.map((par, i) => ({ driver: 1, approach: Math.max(0, par - 3) + ((i + k) % 3 === 0 ? 1 : 0), putts: (i + k) % 4 === 0 ? 3 : 2 })), 17);
      r.closed = true;
      return { id: `past-${k}`, endedAt: d.getTime() + 3600000, round: r };
    });
    localStorage.setItem(roundKey, JSON.stringify(mid));
    localStorage.setItem(historyKey, JSON.stringify(past));
    localStorage.setItem(prefsKey, JSON.stringify({ course: 'everis', front: 'saebyul', back: 'lake', coach: true, split: true, home: true }));
  }, [STORAGE_KEY, HISTORY_KEY, PREFS_KEY] as const);
  await page.reload();
  await expect(page.locator('#entry')).toBeVisible();
}

/**
 * What one screen shows, by the system's measures (the same function measured v29 for the v30 note): background
 * colours as sRGB bytes (one colour written two ways counts once; anything see-through is listed), radii per corner,
 * shadows by shape, type sizes of text, and what wears the accent. An element wholly under an open modal dialog and
 * not in it is covered: the full-screen picker hides 기록 entirely.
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
  probe.style.background = 'var(--action)';
  document.body.append(probe);
  const accentKey = bytes(getComputedStyle(probe).backgroundColor).join(' ');
  probe.style.background = 'var(--lime)';
  const limeKey = bytes(getComputedStyle(probe).backgroundColor).join(' ');
  probe.style.background = 'var(--chip-on-art)';
  const chipOnArt = getComputedStyle(probe).backgroundColor;
  probe.remove();
  const modal = [...document.querySelectorAll('dialog[open]')].find((d) => d.matches(':modal'));
  const cover = modal?.getBoundingClientRect();
  const seen = { background: new Map<string, string[]>(), radius: new Map<string, string[]>(), shadow: new Map<string, string[]>(), fontSize: new Map<string, string[]>() };
  const add = (m: Map<string, string[]>, k: string, d: string) => m.set(k, [...(m.get(k) ?? []), d]);
  const desc = (el: Element) => el.tagName.toLowerCase() + (el.id ? `#${el.id}` : '') + (el.classList.length ? `.${[...el.classList].slice(0, 2).join('.')}` : '');
  const translucent: string[] = [];
  const accent: string[] = [];
  // v39 (the user could not bear the bright green buttons): anything a tap lands on, filled solid lime or the old accent,
  // itself or by a pseudo-element as large as half of it.
  const limeOn: string[] = [];
  const solidLime = (c: string) => [limeKey, accentKey].includes(bytes(c).join(' '));
  for (const control of document.querySelectorAll('button, a[href], [role="button"], [role="tab"], [role="radio"], [role="switch"], summary, label')) {
    const box = control.getBoundingClientRect();
    if (!box.width || !box.height || !(control as HTMLElement).checkVisibility?.()) continue;
    const parts = [getComputedStyle(control), getComputedStyle(control, '::before'), getComputedStyle(control, '::after')];
    if (parts.some((s, k) => solidLime(s.backgroundColor) && (k === 0 || parseFloat(s.width) * parseFloat(s.height) >= (box.width * box.height) / 2))) limeOn.push(desc(control));
  }
  for (const el of document.querySelectorAll('body *')) {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none' || Number(cs.opacity) === 0) continue;
    if (el.closest('[hidden], .sr-only, svg, dialog:not([open])')) continue;
    if (modal && cover && !modal.contains(el) && r.left >= cover.left - 0.5 && r.right <= cover.right + 0.5 && r.top >= cover.top - 0.5 && r.bottom <= cover.bottom + 0.5) continue;
    const d = desc(el);
    if ([...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim())) add(seen.fontSize, cs.fontSize, d);
    if (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent') {
      const [r8, g8, b8, a8] = bytes(cs.backgroundColor);
      // v38: the chip row's pills over the drawing are see-through by the user's call: the one exception, not counted.
      const pill = a8 < 255 && el.closest('#hole-info') !== null && cs.backgroundColor === chipOnArt;
      if (a8 > 0 && !pill) {
        add(seen.background,`rgb(${r8} ${g8} ${b8}${a8 < 255 ? ` / ${(a8 / 255).toFixed(2)}` : ''})`, d);
        if (a8 < 255) translucent.push(d);
        if (`${r8} ${g8} ${b8} ${a8}` === accentKey) accent.push(d);
      }
    }
    for (const corner of [cs.borderTopLeftRadius, cs.borderTopRightRadius, cs.borderBottomRightRadius, cs.borderBottomLeftRadius]) {
      if (corner !== '0px') add(seen.radius, corner, d);
    }
    if (cs.boxShadow !== 'none') add(seen.shadow, cs.boxShadow.replace(/(rgba?|color|oklab|oklch|lab|lch|hsla?)\([^)]*\)/g, 'c'), d);
  }
  const list = (m: Map<string, string[]>) => [...m.entries()].map(([v, l]) => `${v} (${[...new Set(l)].slice(0, 3).join(' ')})`);
  return {
    background: list(seen.background), radius: list(seen.radius), shadow: list(seen.shadow), fontSize: list(seen.fontSize),
    translucent: [...new Set(translucent)], accent: [...new Set(accent)], limeOn: [...new Set(limeOn)],
  };
}

/** The audit's screens in its order, each reached from the one before. */
const SYSTEM_SCREENS: [string, (page: Page) => Promise<unknown>][] = [
  ['코스 선택', async (page) => { await page.goto('/'); await expect(page.locator('#picker')).toBeVisible(); }],
  ['기록 기본', (page) => seedAudit(page)],
  ['기록 상세', (page) => page.getByRole('button', { name: '상세', exact: true }).click()],
  ['어프로치 패널', (page) => page.locator('#lbl-short').click()],
  ['홀 목록', async (page) => {
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: '기본', exact: true }).click();
    await page.locator('#hole-btn').click();
  }],
  ['메뉴', async (page) => { await page.keyboard.press('Escape'); await page.getByRole('button', { name: '메뉴' }).first().click(); }],
  ['스코어카드', async (page) => { await page.locator('#menu-close').click(); await tab(page, '스코어카드').click(); }],
  ['분석', (page) => page.getByRole('radio', { name: '분석', exact: true }).click()],
  ['분석 끝', (page) => page.locator('#card-view').evaluate((el) => el.scrollTo(0, el.scrollHeight))],
  ['요약', async (page) => {
    await page.locator('#finish-round').click();
    await page.getByRole('button', { name: '그대로 마치기' }).click();
    await expect(page.locator('#summary')).toBeVisible();
  }],
  ['지난 라운드', async (page) => { await page.locator('#sum-close').click(); await tab(page, '지난 라운드').click(); }],
];
/** The primary action, the one thing on a screen that wears the accent (v30–v38; v39 gives it the lime edge instead). */
const PRIMARY = ['#picker-start', '#sum-archive', '#finish-round', '#now-continue'];
/**
 * v39's see-through surfaces (the user's glow mock-up; tests/ui-rules.test.ts holds the stylesheet to the same tokens):
 * map glass over the hole (dark green 64% since v42, 50% before; 70% pressed), the panels' dark glass (82%), and white tints of at most 24% for
 * fills, chosen controls and primary actions, and lime light of at most 10% (the scorecard's current column). The deep glass of the card and the island is a gradient, not a colour.
 */
const isGlass = (bg: string) => {
  const m = /^rgb\((\d+) (\d+) (\d+) \/ ([\d.]+)\)$/.exec(bg);
  if (!m) return false;
  const [r, g, b, a] = m.slice(1).map(Number);
  // The scorecard's current column is lime light at 8% (a canvas reads a faint colour back a few bytes off).
  const lime = Math.abs(r - 196) <= 8 && Math.abs(g - 224) <= 8 && Math.abs(b - 79) <= 8 && a <= 0.1;
  // The map glass at 64% (v42) reads back a byte under its dark green (9 23 16) through the canvas, so ±1 there.
  const mapGreen = Math.abs(r - 10) <= 1 && Math.abs(g - 24) <= 1 && Math.abs(b - 16) <= 1;
  // v56: a window set into the glass (the switcher, the badge, the figures, the search field), the glass's darker green.
  const windowGreen = Math.abs(r - 4) <= 1 && Math.abs(g - 12) <= 1 && Math.abs(b - 8) <= 1 && a === 0.78;
  return (mapGreen && (a === 0.64 || a === 0.7)) || windowGreen || (r === 13 && g === 28 && b === 20 && a === 0.82) || (r === 255 && g === 255 && b === 255 && a <= 0.24) || lime;
};
/**
 * A shadow's layers in v39: the v30 drops, the glass drop, the lime edge, and lime glows no wider than 26px. v46: the
 * edge is 1px, and a panel's 1px hairline (inset) took the place of its lime halo.
 */
// v56 (the user's pick of 시안 C): Range Note's materials besides: a key's seat and its 1px foot (the window's lit lower
// edge is the same layer), a window's shade inside, an engraved groove's lit edge, the island's lit top edge, and the
// name plate's lamp set into it.
const SHADOW_LAYER = /^c (0px 2px 6px 0px|0px 12px 32px 0px|0px -8px 32px 0px|0px 6px 16px 0px|0px 0px 0px 1px( inset)?|0px 0px (\d|1\d|2[0-6])px( \dpx)?( 0px)?|0px 1px 0px 1px|0px 2px 8px 0px inset|0px 1px 0px 0px( inset)?|0px -1px 0px 0px|0px 1px 1px 0px inset)$/;

for (const [width, height] of [[390, 844], [375, 553]] as const) {
  test.describe(`one design system on a ${width}×${height} phone (v30; v39 glass)`, () => {
    test.use({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

    // v39 replaced v30's opaque-only rule with glass (the spec: rewrite the rule checks to the new limits, as numbers):
    // at most six opaque backgrounds, any see-through one from the glass family; four radii (full, card, tile and the
    // scorecard's 6px); at most five shadows, each made of the v39 layers; seven type sizes (v30's five on 기록 plus the
    // ring's 32 and the badge's 20, or the strip's 22 over the low switcher's); and the accent never fills anything a tap
    // lands on.
    test('every screen keeps to six opaque backgrounds and glass, five radii, eight shadows of the v39 layers and v56 materials and seven type sizes, and no lime slab', async ({ page }) => {
      const over: string[] = [];
      for (const [name, go] of SYSTEM_SCREENS) {
        await go(page);
        await settled(page);
        const found = await page.evaluate(styleInventory);
        const limit = (what: string, values: string[], max: number) => {
          if (values.length > max) over.push(`${name}: ${values.length} ${what} (≤ ${max}): ${values.join(' | ')}`);
        };
        const opaque = found.background.filter((b) => !b.includes(' / '));
        const clear = found.background.filter((b) => b.includes(' / ')).map((b) => b.replace(/ \(.*$/, ''));
        limit('opaque backgrounds', opaque, 6);
        const odd = clear.filter((b) => !isGlass(b));
        if (odd.length) over.push(`${name}: see-through but not glass: ${odd.join(' | ')}`);
        // v46 (the user's pick of mock-up A): round, control 12, card 16, tile 8 and the table's 6, one level more than
        // v30's full/card/tile now that a control is no pill.
        limit('radii', found.radius, 5);
        const radii = found.radius.map((r) => r.replace(/ \(.*$/, '')).filter((r) => !['999px', '16px', '12px', '8px', '6px', '50%'].includes(r));
        if (radii.length) over.push(`${name}: radii off the scale: ${radii.join(' | ')}`);
        // v56 (the user's pick of 시안 C) adds three: a key's ring, a chosen key's lime ring and a window's shade.
        limit('shadows', found.shadow, 8);
        const layers = found.shadow.map((s) => s.replace(/ \(.*$/, '')).flatMap((s) => s.split(/, (?=c )/)).filter((l) => !SHADOW_LAYER.test(l));
        if (layers.length) over.push(`${name}: shadow layers off the system: ${[...new Set(layers)].join(' | ')}`);
        limit('type sizes', found.fontSize, 7);
        if (found.limeOn.length) over.push(`${name}: a lime slab on ${found.limeOn.join(' ')}`);
        const stray = found.accent.filter((d) => !PRIMARY.some((id) => d.includes(id)));
        if (stray.length) over.push(`${name}: the accent on ${stray.join(' ')}`);
      }
      expect(over).toEqual([]);
    });
  });
}

// v39 (the user: what is chosen has a lime edge and glow, never a lime fill): a chosen control on the glass is light glass
// (white 10%) with white letters, a 1.5px lime edge inside and a soft lime glow; a chosen tab (the card's, the scorecard's
// switch, the island's) has no fill, white letters and a glowing lime underline or dot. The course picker is still on
// paper: its chosen ones white with ink letters and a turf edge, and on its dark rough the region chip inverts (v30).
// v56 (the user's pick of 시안 C): a chosen control is a key now, the lighter one with the same lime edge; a chosen list
// row (the picker's course) stays light glass with it; the card's tabs and the island keep their lime mark, and
// 스코어카드 | 분석 became two keys. v57 (the user's pick of B): it changes the view, so it is the card's underline tabs again.
test('marks whatever is chosen one way: a lighter key with a lime edge (v56), a list row light glass with it, tabs by a lime underline; the picker the same', async ({ page }) => {
  const chosen: string[] = [];
  const look = async (selector: string) => {
    const el = page.locator(selector).first();
    await expect(el, selector).toBeVisible();
    // Read at rest: chips and shot tabs ease their colour in.
    await settled(page);
    return el.evaluate((node) => ({ background: getComputedStyle(node).backgroundColor, color: getComputedStyle(node).color, ring: getComputedStyle(node).boxShadow }));
  };
  const expectLook = async (selector: string, want: { background: string; color: string; ring: string }) => {
    const got = await look(selector);
    chosen.push(`${selector}: ${JSON.stringify(got) === JSON.stringify(want) ? 'ok' : JSON.stringify(got)}`);
  };
  // v42 (the user's call): the edge alone; the glow is the hole ring's and the main action's only. v46: 1px, and the
  // ring alone glows.
  const LIME_EDGE = 'rgb(196, 224, 79) 0px 0px 0px 1px inset';
  const onGlass = 'rgb(244, 247, 240)';
  const control = (selector: string) => expectLook(selector, { background: KEY_ON, color: onGlass, ring: KEY_ON_RING });
  const row = (selector: string) => expectLook(selector, { background: 'rgba(255, 255, 255, 0.1)', color: onGlass, ring: LIME_EDGE });
  /** A tab: no fill, white letters, and the lime mark (underline or dot) under it, unlit (v42; it glowed in v39–v41). */
  const tabMark = async (selector: string, mark: '::before' | '::after') => {
    const got = await look(selector);
    const line = await page.locator(selector).first().evaluate((node, m) => {
      const s = getComputedStyle(node, m);
      return { fill: s.backgroundColor, glow: s.boxShadow !== 'none' };
    }, mark);
    const ok = got.background === 'rgba(0, 0, 0, 0)' && got.color === onGlass && line.fill === 'rgb(196, 224, 79)' && !line.glow;
    chosen.push(`${selector}: ${ok ? 'ok' : JSON.stringify({ ...got, ...line })}`);
  };
  await page.goto('/');
  await expect(page.locator('#picker')).toBeVisible();
  // The picker is on the glass too now (the user: 새 라운드's screen had not taken the design): its chosen region,
  // length, nines and course the same light glass with a lime edge (unlit since v42), and no outline drawn besides.
  for (const selector of [".picker .chip[aria-pressed='true']", ".pk-len button[aria-pressed='true']", ".nine-pick button[aria-checked='true']", ".picker-list .course[aria-pressed='true']"]) {
    await (selector.includes('.course') ? row(selector) : control(selector));
    expect(await page.locator(selector).first().evaluate((el) => getComputedStyle(el).outlineStyle), selector).toBe('none');
  }
  // One not chosen: a key with no lime (v56; no ring at all until v55).
  expect(await page.locator(".picker .chip[aria-pressed='false']").first().evaluate((el) => getComputedStyle(el).boxShadow)).toBe(KEY_RING);
  await page.getByRole('button', { name: '이 코스로 시작' }).click();
  await tabMark(".sheet .mode[aria-pressed='true']", '::before');
  await tabMark('#tab-entry', '::after');
  await page.getByRole('button', { name: '상세', exact: true }).click();
  await page.locator('#split-tip').click();
  await page.getByRole('button', { name: '페어웨이' }).click();
  await control(".dir[aria-pressed='true']");
  await page.locator(".tchip[data-tee='long']").click();
  await control(".tchip[aria-pressed='true']");
  await longPress(page, 'driver');
  await control(".np-row button[aria-pressed='true']");
  await page.keyboard.press('Escape');
  // A second drive, so the panel shows its shot tabs; the first, the 페어웨이 one, chosen.
  await tap(page, 'driver');
  await page.locator('#lbl-driver').click();
  await page.locator('.sp-shots button').first().click();
  await control(".sp-shots button[aria-pressed='true']");
  await control(".sp-chip[aria-pressed='true']");
  await page.keyboard.press('Escape');
  await showCard(page);
  await tabMark("#sc-pick-card[aria-checked='true']", '::before');
  expect(chosen.filter((line) => !line.endsWith(': ok'))).toEqual([]);
  // The island's chosen tab is white, its icon and name.
  expect(await page.locator('#tab-card').evaluate((el) => getComputedStyle(el).color)).toBe(onGlass);
});

test('the picker as the 기록 screen: its sheet a floating card, the chosen course rounded, and no chosen glow cut square by a scroller (v41)', async ({ page }) => {
  for (const [width, height] of [[390, 844], [360, 640]]) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await expect(page.locator('#picker')).toBeVisible();
    await settled(page);
    // The user: the picker had not taken the design. The sheet floats as the 기록 screen's card does: inset from both
    // sides and the bottom, every corner rounded.
    const foot = await page.locator('.picker-foot').evaluate((el) => {
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      return { left: r.left, right: innerWidth - r.right, bottom: innerHeight - r.bottom, radii: [s.borderTopLeftRadius, s.borderTopRightRadius, s.borderBottomRightRadius, s.borderBottomLeftRadius] };
    });
    expect(foot.left, `${width}`).toBeGreaterThanOrEqual(12);
    expect(foot.right, `${width}`).toBeGreaterThanOrEqual(12);
    expect(foot.bottom, `${width}`).toBeGreaterThanOrEqual(8);
    // v46 (the user's pick of mock-up A): cards 16px, tiles 8px.
    expect(foot.radii, `${width}`).toEqual(['16px', '16px', '16px', '16px']);
    // The chosen course is a rounded tile inside the list, not a square band whose lower edge runs flat.
    const course = await page.locator(".picker-list .course[aria-pressed='true']").evaluate((el) => getComputedStyle(el).borderBottomLeftRadius);
    expect(parseFloat(course)).toBeGreaterThanOrEqual(8);
    // Every chosen control's glow shows round it: the nearest ancestor that clips (the region row, the list, the
    // nines' row) leaves 8px of room on each side (less a subpixel, as the list comes to rest), where the 14px glow has faded to almost nothing. Before v41 the
    // row and the list cut it at the control's edge, so a dark rectangle stood round 전체, 새별 and the chosen course.
    const cut = await page.evaluate(() => {
      const out: string[] = [];
      for (const el of document.querySelectorAll<HTMLElement>(".picker .chip[aria-pressed='true'], .pk-len button[aria-pressed='true'], .nine-pick button[aria-checked='true'], .picker-list .course[aria-pressed='true']")) {
        const r = el.getBoundingClientRect();
        if (!r.width) continue;
        for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
          const s = getComputedStyle(a);
          if (s.overflowX === 'visible' && s.overflowY === 'visible') continue;
          const c = a.getBoundingClientRect();
          const room = [r.top - c.top, c.right - r.right, c.bottom - r.bottom, r.left - c.left];
          // At rest the chosen ones are in view, so every side counts (v41 first left the nines' sides out, and a dark
          // edge still stood left of 새별).
          if (Math.min(...room) < 7.5) out.push(`${el.textContent!.trim().slice(0, 12)} in .${a.className}: ${room.map((v) => v.toFixed(1)).join(',')}`);
          break;
        }
      }
      return out;
    });
    expect(cut, `${width}`).toEqual([]);
  }
});

test('paints each count over both halves of its capsule, whole, in 기본 and 상세 (v30: the halves are opaque now)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  await tap(page, 'driver');
  // Hit-testing follows paint order: with the row made hittable for a moment, the digit's lower part must be the
  // topmost thing there, not the − half (before v30 the half's tint was see-through and painted over it unnoticed).
  const onTop = (key: string) => page.evaluate((k) => {
    const count = document.getElementById(`count-${k}`)!;
    const row = count.parentElement!;
    row.style.pointerEvents = 'auto';
    const r = count.getBoundingClientRect();
    const hit = document.elementFromPoint(r.left + r.width / 2, r.bottom - 2);
    row.style.pointerEvents = '';
    return hit === count || hit === row ? 'count' : `${hit?.tagName.toLowerCase()}.${[...(hit?.classList ?? [])].join('.')}`;
  }, key);
  for (const key of KEYS.기본) expect(await onTop(key), `기본 ${key}`).toBe('count');
  await page.getByRole('button', { name: '상세', exact: true }).click();
  await page.locator('#split-tip').click();
  await settled(page);
  for (const key of KEYS.상세) expect(await onTop(key), `상세 ${key}`).toBe('count');
});

/* ---------- v32: one bar, one frame, one focal point per screen (정리 4단계: 구조) ---------- */

/** The bar, left to right (v32): the three views, then 메뉴. No view carries a menu button of its own, and the way home
 * is at the top left. */
const BAR = ['#tab-card', '#tab-entry', '#tab-hist', '#bar-menu'];
const BAR_LABELS = ['스코어카드', '기록', '지난 라운드', '메뉴'];

/** The first ancestor that clips `selector` (overflow other than visible) and is smaller than it, or null. */
const clippedBy = (page: Page, selector: string) => page.locator(selector).first().evaluate((el) => {
  const r = el.getBoundingClientRect();
  for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
    const s = getComputedStyle(a);
    if (s.overflowX === 'visible' && s.overflowY === 'visible') continue;
    const c = a.getBoundingClientRect();
    if (r.left < c.left - 0.5 || r.right > c.right + 0.5 || r.top < c.top - 0.5 || r.bottom > c.bottom + 0.5) return `${a.tagName.toLowerCase()}.${[...a.classList].join('.')}`;
  }
  return null;
});

/**
 * Where the ink sits inside a round badge: how far its first and last drawn rows are from the disc's top and bottom edge,
 * in CSS px, read from a screenshot of the disc (its own colour taken left of the middle, its 3px rim left out).
 */
async function inkIn(page: Page, selector: string) {
  const box = (await page.locator(selector).boundingBox())!;
  // Callers measure at rest, and the badge holds no caret: nothing for the screenshot to change.
  const png = await page.screenshot({ clip: box, caret: 'initial' });
  return page.evaluate(async ([src, width]) => {
    const img = new Image();
    img.src = src;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    ctx.drawImage(img, 0, 0);
    const data = ctx.getImageData(0, 0, img.width, img.height).data;
    const scale = img.width / width;
    const at = (x: number, y: number) => {
      const i = (y * img.width + x) * 4;
      return [data[i], data[i + 1], data[i + 2]];
    };
    const ground = at(Math.round(img.width * 0.2), Math.round(img.height / 2));
    const radius = img.width / 2;
    let top = Infinity;
    let bottom = -Infinity;
    for (let y = 0; y < img.height; y += 1) {
      for (let x = 0; x < img.width; x += 1) {
        if (Math.hypot(x + 0.5 - radius, y + 0.5 - radius) > radius - 3 * scale) continue;
        const p = at(x, y);
        if (Math.abs(p[0] - ground[0]) + Math.abs(p[1] - ground[1]) + Math.abs(p[2] - ground[2]) > 120) {
          top = Math.min(top, y);
          bottom = Math.max(bottom, y);
        }
      }
    }
    return { above: top / scale, below: (img.height - 1 - bottom) / scale };
  }, [`data:image/png;base64,${png.toString('base64')}`, box.width] as const);
}

async function setBig(page: Page, on: boolean) {
  await page.evaluate(([key, big]) => localStorage.setItem(key as string, JSON.stringify({ ...JSON.parse(localStorage.getItem(key as string) ?? '{}'), big })), [PREFS_KEY, on] as const);
  await page.reload();
  await page.evaluate(() => document.fonts.ready);
}

for (const [width, height] of [[360, 640], [375, 553], [390, 844]] as const) {
  test.describe(`one bar and one frame on a ${width}×${height} phone (v32)`, () => {
    test.use({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

    test('one bar is the whole navigation: 스코어카드, 기록, 지난 라운드 and 메뉴 in a row of equal columns', async ({ page }) => {
      await open(page);
      await atRest(page);
      await expect(page.locator('.app [data-menu]')).toHaveCount(0);
      await expect(page.locator('[data-menu]')).toHaveCount(1);
      await expect(page.locator('#bar-menu')).toHaveAttribute('aria-haspopup', 'dialog');
      await expect(page.getByRole('tab')).toHaveCount(3);
      // Only the app's own places: the way back to the site is not in the bar.
      await expect(page.locator('#views a')).toHaveCount(0);
      const bar = await rect(page, '#views');
      const items = await Promise.all(BAR.map((s) => rect(page, s)));
      for (const [i, item] of items.entries()) {
        await expect(page.locator(BAR[i])).toHaveText(BAR_LABELS[i]);
        expect(Math.min(item.width, item.height), `${BAR_LABELS[i]}: a 48px target`).toBeGreaterThanOrEqual(48);
        expectAligned(midY(item), midY(bar), `${BAR_LABELS[i]} on the bar's line`);
        expectAligned(item.width, items[0].width, `${BAR_LABELS[i]} as wide as 스코어카드`);
        if (i) expect(item.x, `${BAR_LABELS[i]} after ${BAR_LABELS[i - 1]}`).toBeGreaterThanOrEqual(items[i - 1].x + items[i - 1].width - 0.5);
      }
      expectAligned(items[0].x - bar.x, bar.x + bar.width - (items[3].x + items[3].width), 'the row centred in the bar');
    });

    test('홈 is at the top left of every view: on the top bar’s line, a 48px target, clear of the title, quiet', async ({ page }) => {
      await open(page);
      await atRest(page);
      // v39: the top bar's line is the course's and the round's (the switcher moved down to the card).
      const line = midY(await rect(page, '#entry .round-head'));
      const home = page.locator('.home-link');
      await expect(home).toHaveCount(1);
      // v37: a button into the app, not a link to the site.
      expect(await home.evaluate((el) => el.tagName)).toBe('BUTTON');
      for (const [name, title] of [['기록', '#entry .round-head'], ['스코어카드', '#card-view .sc-title'], ['지난 라운드', '#hist-view .sc-title']] as const) {
        await tab(page, name).tap();
        await settled(page);
        await expect(home, name).toBeVisible();
        const box = await rect(page, '.home-link');
        expectAligned(box.x, 16, `${name}: 홈 on the inset`);
        expectAligned(midY(box), line, `${name}: 홈 on the top bar's line`);
        expect(Math.min(box.width, box.height), `${name}: a 48px target`).toBeGreaterThanOrEqual(48);
        expect(box.x + box.width, `${name}: clear of the title`).toBeLessThanOrEqual((await rect(page, title)).x);
        // No fill of its own: a quiet way out, not a control of the round.
        expect(await home.evaluate((el) => getComputedStyle(el).backgroundColor), name).toBe('rgba(0, 0, 0, 0)');
      }
    });

    // v39 (the user: no ground behind the paper screens' title, "it scrolls away with the page"; 스코어카드 and 지난 라운드
    // as 기록): the painted course behind, a title with no ground on the top bar's line that scrolls away (홈 fading with it
    // past 8px), and the page's panels deep glass with card corners (v32–v38: a deep header held at the top, a paper sheet).
    test('스코어카드 and 지난 라운드 sit in 기록’s frame: the course behind, the title on the top bar’s line scrolling away with 홈, the panels deep glass', async ({ page }) => {
      await open(page);
      await seed(page, SEVEN_HOLES, 5);
      await seedHistory(page, [10, 12, 8]);
      await atRest(page);
      const line = midY(await rect(page, '#entry .round-head'));
      const onDark = await token(page, '--on-dark');
      for (const [name, view, panel] of [['스코어카드', '#card-view', '#sc-sheet'], ['지난 라운드', '#hist-view', '#hist-view .box']] as const) {
        await tab(page, name).tap();
        await page.locator(view).evaluate((el) => el.scrollTo(0, 0));
        await settled(page);
        // The painted course shows behind: the canvas is up, the view and its body clear.
        await expect(page.locator('#course-paint')).toBeVisible();
        for (const part of [view, `${view} .sc-top`, `${view} > .sc-body`]) {
          expect(await page.locator(part).evaluate((el) => [getComputedStyle(el).backgroundColor, getComputedStyle(el).backgroundImage]), `${name}: ${part} clear`).toEqual(['rgba(0, 0, 0, 0)', 'none']);
        }
        expect(await page.locator(`${view} .sc-title h2`).evaluate((el) => getComputedStyle(el).color), `${name}: the title`).toBe(onDark);
        // 스코어카드's title says which round, as 기록's says which hole; its view's name is on the tab and the switch.
        if (view === '#card-view') {
          await expect(page.locator('#sc-title-h')).toHaveText(/^\d{1,2}월 \d{1,2}일 라운드$/);
          await expect(page.locator('#sc-sub')).toHaveText('에버리스 골프리조트 새별·레이크');
        }
        const title = await rect(page, `${view} .sc-title`);
        expectAligned(midY(title), line, `${name}: title on the top bar's line`);
        expectAligned(midX(title), width / 2, `${name}: title centred`);
        const look = await page.locator(panel).first().evaluate((el) => {
          const s = getComputedStyle(el);
          return { image: s.backgroundImage, filter: s.backdropFilter || s.getPropertyValue('-webkit-backdrop-filter'), corner: s.borderTopLeftRadius };
        });
        // v46: the card radius is 16px (the user's pick of mock-up A).
        expect(look, `${name}: the panel`).toEqual({ image: 'linear-gradient(rgba(14, 30, 21, 0.62), rgba(10, 22, 15, 0.74))', filter: 'blur(18px) saturate(1.4)', corner: '16px' });
        // The title scrolls away with the page, and 홈 fades once the page has moved past 8px; back at the top it returns.
        await expect(page.locator('body')).not.toHaveClass(/scrolled/);
        await page.locator(view).evaluate((el) => el.scrollTo(0, el.scrollHeight));
        await settled(page);
        if (await page.locator(view).evaluate((el) => el.scrollTop > 8)) {
          expect((await rect(page, `${view} .sc-title`)).y, `${name}: title scrolled away`).toBeLessThan(title.y);
          await expect(page.locator('body')).toHaveClass(/scrolled/);
          await expect.poll(() => page.locator('.home-link').evaluate((el) => [getComputedStyle(el).opacity, getComputedStyle(el).pointerEvents]), `${name}: 홈 gone`).toEqual(['0', 'none']);
          await page.locator(view).evaluate((el) => el.scrollTo(0, 0));
          await settled(page);
          await expect(page.locator('body')).not.toHaveClass(/scrolled/);
          await expect.poll(() => page.locator('.home-link').evaluate((el) => getComputedStyle(el).opacity), `${name}: 홈 back`).toBe('1');
        }
      }
      await tab(page, '스코어카드').tap();
      await page.locator('#card-view').evaluate((el) => el.scrollTo(0, 0));
      await settled(page);
      const edit = await rect(page, '#edit-par');
      expectAligned(edit.x + edit.width, width - 16, '파 수정 on the right inset');
      expectAligned(midY(edit), line, '파 수정 on the line');
      // v39: 파 수정 is quiet and 40px, so the round's score stays the loudest thing on the page: light glass until v55,
      // since v56 a plain key (no lime).
      expect(await page.locator('#edit-par').evaluate((el) => ({ background: getComputedStyle(el).backgroundColor, shadow: getComputedStyle(el).boxShadow }))).toEqual({ background: KEY, shadow: KEY_RING });
      expectAligned(edit.height, 40, '파 수정 40px');
    });

    test('the long-press coach mark shows whole over the capsules’ midline, no longer cut by the middle capsule', async ({ page }) => {
      await open(page);
      const coach = page.locator('#coach');
      await expect(coach).toBeVisible();
      await expect(coach).toHaveText('숫자를 길게 누르면 바로 골라요');
      await atRest(page);
      expect(await clippedBy(page, '#coach')).toBeNull();
      const box = await rect(page, '#coach');
      const clubs = await rect(page, '#clubs');
      expect(box.x).toBeGreaterThanOrEqual(clubs.x - 0.5);
      expect(box.x + box.width).toBeLessThanOrEqual(clubs.x + clubs.width + 0.5);
      expectAligned(midY(box), midY(await rect(page, '.club-approach .pill')), 'on the capsules’ midline');
      expectAligned(midX(box), width / 2, 'centred');
    });

    // v39 (the user's call, 4e99ce4): 상세 has no 빼기. v36–v38 brought it into the row with the first penalty, which
    // re-spread OB · 벙커 · 해저드 under the finger; now #pen-undo never shows in 상세, whatever the counts, and the three
    // stay on the pad's far-left, 페어웨이 and far-right lines as taps add, and 되돌리기 or a long press take away.
    test('상세 never shows 빼기 at any count, and OB, 벙커 and 해저드 do not move as penalties come and go', async ({ page }) => {
      await open(page);
      await page.getByRole('button', { name: '기본', exact: true }).click();
      await atRest(page);
      await expect(page.locator('#pens')).toBeHidden();
      await page.getByRole('button', { name: '상세', exact: true }).click();
      if (await page.locator('#split-tip').isVisible()) await page.locator('#split-tip').click();
      await atRest(page);
      const undo = page.locator('#pen-undo');
      const pens = ['#stake-ob', '#stake-bunker', '#stake-hazard'] as const;
      const parts = pens.flatMap((s) => [s, `${s} .pen-icon`]);
      const boxes = () => Promise.all(parts.map((s) => rect(page, s)));
      const sheet = await rect(page, '#sheet');
      const lines = await Promise.all(['far-left', 'fairway', 'far-right'].map((d) => rect(page, `#pad button[data-tee="${d}"]`)));
      const before = await boxes();
      pens.forEach((s, j) => expectAligned(midX(before[2 * j + 1]), midX(lines[j]), `${s} on the pad's line at rest`));
      /** After each change: no 빼기 at all (v51 took out the hidden one), and every pill and icon where it stood, to half a pixel. */
      const unmoved = async (what: string, counts: [number, number, number]) => {
        await atRest(page);
        for (const [j, s] of pens.entries()) {
          if (counts[j]) await expect(page.locator(`${s} .pen-count`), `${what}: ${s} count`).toHaveText(String(counts[j]));
          else await expect(page.locator(`${s} .pen-count`), `${what}: ${s} count`).toHaveClass(/zero/);
        }
        await expect(undo, `${what}: 빼기`).toHaveCount(0);
        for (const name of ['OB', '해저드', '벙커', '벌타']) await expect(page.getByRole('button', { name: `${name} 하나 빼기` }), `${what}: ${name} 빼기`).toHaveCount(0);
        const now = await boxes();
        now.forEach((b, k) => {
          for (const side of ['x', 'y', 'width', 'height'] as const) {
            expect(Math.abs(b[side] - before[k][side]), `${what}: ${parts[k]} ${side} ${b[side].toFixed(2)} vs ${before[k][side].toFixed(2)}`).toBeLessThanOrEqual(0.5);
          }
        });
        const card = await rect(page, '#sheet');
        expectAligned(card.y, sheet.y, `${what}: card top`);
        expectAligned(card.height, sheet.height, `${what}: card height`);
      };
      await unmoved('at rest', [0, 0, 0]);
      await tap(page, 'ob');
      await unmoved('the first OB', [1, 0, 0]);
      await page.getByRole('button', { name: '벙커 하나 더하기' }).click();
      await unmoved('a 벙커', [1, 1, 0]);
      await tap(page, 'hazard');
      await unmoved('a 해저드', [1, 1, 1]);
      await tap(page, 'ob');
      await unmoved('a second OB', [2, 1, 1]);
      await longPressPen(page, 'ob');
      await page.getByRole('button', { name: '5번 이상' }).click();
      await unmoved('OB 5+ by the picker', [5, 1, 1]);
      // 되돌리기 at the card's tab row takes the 해저드 4 back (v51: at every height, and no time runs out).
      await longPressPen(page, 'hazard');
      await page.getByRole('button', { name: '4번', exact: true }).click();
      await expect(page.locator('#stake-hazard .pen-count')).toHaveText('4');
      await page.getByRole('button', { name: '되돌리기' }).click();
      await unmoved('되돌리기 after 해저드 4', [5, 1, 1]);
      await longPressPen(page, 'hazard');
      await page.getByRole('button', { name: '4번', exact: true }).click();
      await unmoved('해저드 4 by the picker', [5, 1, 4]);
      for (const [j, key] of (['ob', 'bunker', 'hazard'] as const).entries()) {
        await longPressPen(page, key);
        await page.getByRole('button', { name: '0번', exact: true }).click();
        const counts: [number, number, number] = [0, 0, 0];
        for (let k = j + 1; k < 3; k++) counts[k] = [5, 1, 4][k];
        await unmoved(`${key} to 0 by the picker`, counts);
      }
    });
  });
}

test('메뉴 in the bar opens the menu from every view, says only what it is, and gives the focus back (v32)', async ({ page }) => {
  await open(page);
  for (const name of ['기록', '스코어카드', '지난 라운드'] as const) {
    await tab(page, name).click();
    await page.locator('#bar-menu').click();
    await expect(page.locator('#menu')).toBeVisible();
    await expect(page.locator('#menu .menu-head')).toHaveText('메뉴');
    await page.keyboard.press('Escape');
    await expect(page.locator('#menu')).toBeHidden();
    await expect(page.locator('#bar-menu')).toBeFocused();
  }
});

test.describe('the bar at 360 in 큰 글씨 and with wider type (v32)', () => {
  // bypassCSP only to add the widening style.
  test.use({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, bypassCSP: true });

  test('each label stays whole inside its own column', async ({ page }) => {
    await open(page);
    const whole = async (where: string) => {
      await atRest(page);
      for (const [i, s] of BAR.entries()) {
        const item = await rect(page, s);
        const label = await rect(page, `${s} .tab-label`);
        expect(label.x, `${where}: ${BAR_LABELS[i]} left`).toBeGreaterThanOrEqual(item.x - 0.5);
        expect(label.x + label.width, `${where}: ${BAR_LABELS[i]} right`).toBeLessThanOrEqual(item.x + item.width + 0.5);
      }
    };
    await setBig(page, true);
    await expect(page.locator('body')).toHaveClass(/big/);
    await whole('큰 글씨');
    await setBig(page, false);
    await page.addStyleTag({ content: WIDER });
    await whole('wider type');
  });
});

test('the bar steps back while a panel is open over 기록, and comes back when it closes (v32)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  const opacity = () => page.locator('#views .bar').evaluate((el) => Number(getComputedStyle(el).opacity));
  await atRest(page);
  expect(await opacity()).toBe(1);
  const panels: [string, () => Promise<unknown>][] = [
    ['클럽 패널', () => page.locator('#lbl-driver').click()],
    ['홀 목록', () => page.locator('#hole-btn').click()],
    ['숫자 고르기', () => longPress(page, 'driver')],
  ];
  for (const [what, show] of panels) {
    await show();
    await atRest(page);
    expect(await opacity(), what).toBeLessThanOrEqual(0.5);
    await page.keyboard.press('Escape');
    await atRest(page);
    expect(await opacity(), `${what} closed`).toBe(1);
  }
});

/**
 * v39: the card is deep glass over the painted course, its capsules' halves white tints on it, so a colour on the card is
 * seen over a composite: the glass's lighter (62%) and darker (74%) stops over the rough and the fairway (the ground under
 * the card), then the half. Each returns the opaque colour seen there.
 */
async function cardGrounds(page: Page) {
  const grounds: string[] = [];
  for (const ground of [await token(page, '--rough'), await token(page, '--fairway')]) {
    for (const stop of ['rgba(14, 30, 21, 0.62)', 'rgba(10, 22, 15, 0.74)']) grounds.push((await overPaint(page, stop, ground)).seen);
  }
  return grounds;
}

test('each capsule’s split is one see-through line across its midline, edge to edge, lighter than the glyphs, broken by the count (v32, v34)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  // v39: the halves are the card's own white tints on its glass, read where they are and seen over the card's grounds.
  const tints = await page.locator('.club-driver').evaluate((el) => [getComputedStyle(el.querySelector('.plus')!).backgroundColor, getComputedStyle(el.querySelector('.minus')!).backgroundColor]);
  const halves: string[] = [];
  for (const ground of await cardGrounds(page)) for (const tint of tints) halves.push((await overPaint(page, tint, ground)).seen);
  const glyph = await page.locator('.club-driver .plus svg').evaluate((el) => getComputedStyle(el).color);
  for (const mode of ['기본', '상세'] as const) {
    await page.getByRole('button', { name: mode, exact: true }).click();
    if (await page.locator('#split-tip').isVisible()) await page.locator('#split-tip').click();
    await atRest(page);
    for (const key of KEYS[mode]) {
      const where = `${mode} ${key}`;
      const row = await rect(page, `.club-${key} .num-row`);
      const pill = await rect(page, `.club-${key} .pill`);
      // From the capsule's edge to the other, so it reads as the line between the halves, not as ticks by the number.
      expectAligned(row.x, pill.x, `${where}: line from the left edge`);
      expectAligned(row.x + row.width, pill.x + pill.width, `${where}: line to the right edge`);
      expectAligned(midY(row), midY(pill), `${where}: on the midline`);
      const line = await page.locator(`.club-${key} .num-row`).evaluate((el) => ({
        content: getComputedStyle(el, '::before').content, colour: getComputedStyle(el, '::before').borderTopColor,
        width: getComputedStyle(el, '::before').borderTopWidth, gap: parseFloat(getComputedStyle(el).columnGap),
        styles: [getComputedStyle(el, '::before').borderTopStyle, getComputedStyle(el, '::after').borderTopStyle],
      }));
      expect(line.content, where).not.toBe('none');
      expect(line.width, `${where}: a hairline`).toBe('1px');
      // Dashed from v38 (the user's call: a quieter split than a solid line); since v56 an engraved groove (the user's pick
      // of 시안 C): a dark cut on both sides of the count, its lit lower edge under it.
      expect(line.styles, `${where}: engraved`).toEqual(['solid', 'solid']);
      // See-through ink since v34 (the user: the line and the glyphs blend into the capsule): it takes each half's tone,
      // lighter than the glyphs. Decorative, as the two tones mark the split, so under 3:1, but still seen on both.
      const [ours, theirs] = [await overPaint(page, line.colour, halves[0]), await overPaint(page, glyph, halves[0])];
      expect(ours.alpha, `${where}: see-through`).toBeLessThan(1);
      expect(ours.alpha, `${where}: lighter than the glyphs`).toBeLessThan(theirs.alpha);
      for (const half of halves) expect(await contrastBetween(page, (await overPaint(page, line.colour, half)).seen, half), `${where} on ${half}`).toBeGreaterThanOrEqual(1.5);
      expect(line.gap, `${where}: the count clear of the line`).toBeGreaterThanOrEqual(4);
    }
  }
});

test('분석 leads with its finding: the line saying where the strokes went is the pane’s largest text (v32)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await seedAudit(page);
  await showCard(page);
  await page.getByRole('radio', { name: '분석', exact: true }).click();
  await settled(page);
  await expect(page.locator('#lost-note')).toHaveText(/잃었어요\.$/);
  const size = (selector: string) => page.locator(selector).first().evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  const finding = await size('#lost-note');
  const largest = await page.locator('#sc-analysis').evaluate((pane) => Math.max(...[...pane.querySelectorAll('*')]
    .filter((el) => el.id !== 'lost-note' && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim()) && el.getClientRects().length)
    .map((el) => parseFloat(getComputedStyle(el).fontSize))));
  expect(finding).toBeGreaterThan(largest);
  // In the page's full ink: v39 retints the paper screens' --ink to white on the glass, so it is read inside the pane.
  const ink = await page.locator('#sc-analysis').evaluate((pane) => {
    const probe = document.createElement('i');
    probe.style.color = 'var(--ink)';
    pane.append(probe);
    const c = getComputedStyle(probe).color;
    probe.remove();
    return c;
  });
  expect(ink).toBe('rgb(244, 247, 240)');
  expect(await page.locator('#lost-note').evaluate((el) => getComputedStyle(el).color)).toBe(ink);
});

test.describe('the score badge at 4x (v32)', () => {
  // Read from the pixels at 4x: at 1x and 2x a row of pixels is as coarse as the tolerance. bypassCSP only because
  // WebKit's screenshot adds a style of its own, which the page's CSP would refuse and report.
  test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 4, bypassCSP: true });

  test('the score badge is one disc: no ring round it, its number, mark and word centred on it, in 큰 글씨 too', async ({ page }) => {
    await open(page);
    const states: [string, Record<string, number>][] = [
      ['Par', {}], ['진행', { driver: 1, approach: 2 }], ['+1', { driver: 1, approach: 2, putts: 2 }], ['−1', { driver: 1, approach: 1, putts: 1 }],
    ];
    for (const big of [false, true]) {
      if (big) await setBig(page, true);
      for (const [word, hole] of states) {
        await seed(page, { 0: { driver: 0, approach: 0, putts: 0, ...hole } }, 0);
        await page.evaluate(() => document.fonts.ready);
        await atRest(page);
        await expect(page.locator('#hole-name')).toHaveText(word);
        expect(await page.locator('#badge').evaluate((el) => getComputedStyle(el).borderTopWidth), word).toBe('0px');
        const ink = await inkIn(page, '#badge');
        expect(Math.abs(ink.above - ink.below), `${big ? '큰 글씨 ' : ''}${word}: ${ink.above.toFixed(2)}px above, ${ink.below.toFixed(2)}px below`).toBeLessThanOrEqual(1);
      }
    }
  });
});

test.describe('a club panel on a 375×553 phone (v32)', () => {
  test.use({ viewport: { width: 375, height: 553 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

  // v39: 다음 홀 is gone; the panel ends 8px above the floating island instead of covering it.
  test('ends above the floating island instead of covering it', async ({ page }) => {
    await open(page);
    for (const [mode, key] of [['기본', 'approach'], ['상세', 'short']] as const) {
      await page.getByRole('button', { name: mode, exact: true }).tap();
      if (await page.locator('#split-tip').isVisible()) await page.locator('#split-tip').tap();
      await page.locator(`#lbl-${key}`).tap();
      await expect(page.locator('#shot-panel')).toBeVisible();
      await atRest(page);
      const panel = await rect(page, '#shot-panel');
      const island = await rect(page, '#views');
      expect(panel.y + panel.height, `${mode} ${key}`).toBeLessThanOrEqual(island.y - 8 + 0.5);
      expect(panel.y, `${mode} ${key}: on screen`).toBeGreaterThanOrEqual(0);
      await page.keyboard.press('Escape');
      await expect(page.locator('#shot-panel')).toBeHidden();
    }
  });
});

test('분석 and 요약 lead an odd count of tiles with the first across the card and pair the rest: no lone last tile, no gap (v32)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await seedAudit(page);
  await showCard(page);
  await page.getByRole('radio', { name: '분석', exact: true }).click();
  await settled(page);
  const paired = (grid: Span, tiles: Span[], where: string) => {
    expect(tiles.length % 2, `${where}: an odd number of tiles`).toBe(1);
    within1px(tiles[0].x, grid.x, `${where}: first tile from the left edge`);
    within1px(endOf(tiles[0]), endOf(grid), `${where}: first tile to the right edge`);
    for (const [i, t] of tiles.slice(1).entries()) {
      within1px(t.width, tiles[1].width, `${where}: tile ${i + 2} width`);
      // Pairs: each second tile of a pair ends on the right edge, so no row has a gap.
      if (i % 2 === 1) within1px(endOf(t), endOf(grid), `${where}: tile ${i + 2} on the right edge`);
    }
  };
  paired(await spanOf(page, '#analysis .metrics:not(.three)'), await spansOf(page, '#analysis .metrics:not(.three) > div'), '분석');
  // v64: the nines' totals left the summary's tiles for the holes' rows, so this round's are odd without its penalties (no 벌타 tile).
  await page.evaluate((key) => {
    const r = JSON.parse(localStorage.getItem(key)!);
    for (const x of r.holes) Object.assign(x, { ob: 0, hazard: 0 });
    localStorage.setItem(key, JSON.stringify(r));
  }, STORAGE_KEY);
  await page.reload();
  await showCard(page);
  await page.locator('#finish-round').click();
  await page.getByRole('button', { name: '그대로 마치기' }).click();
  await expect(page.locator('#summary')).toBeVisible();
  await settled(page);
  paired(await spanOf(page, '#sum-stats'), await spansOf(page, '#sum-stats > div'), '요약');
});

test('지난 라운드’s line marks each round with a dot and names its first and last days under its ends (v32)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  await seedHistory(page, [10, 12, 8]);
  await tab(page, '지난 라운드').click();
  await settled(page);
  const dots = await spansOf(page, '#history-trends .spark-dot');
  expect(dots).toHaveLength(3);
  const line = await spanOf(page, '#history-trends .spark-line');
  within1px(midOf(dots[0]), line.x, 'first dot on the left end');
  within1px(midOf(dots[2]), endOf(line), 'last dot on the right end');
  await expect(page.locator('#history-trends .spark-dates span')).toHaveText(['10월 1일', '10월 3일']);
  const dates = await spansOf(page, '#history-trends .spark-dates span');
  within1px(dates[0].x, line.x, 'first day under the left end');
  within1px(endOf(dates[1]), endOf(line), 'last day under the right end');
  // Four strokes between the rounds take under half the line's height: the scale spans ten strokes at least, so a stroke
  // or two no longer reads as a steep climb.
  const ys = dots.map((d) => d.y);
  expect(Math.max(...ys) - Math.min(...ys)).toBeLessThan(line.height / 2);
});

test('labels read at 7:1 in sunlight: the quiet ink on white, paper and the light tint, the bar’s labels on deep (v32)', async ({ page }) => {
  await open(page);
  const muted = await token(page, '--muted');
  for (const ground of ['--white', '--paper', '--fill']) expect(await contrastBetween(page, muted, await token(page, ground)), ground).toBeGreaterThanOrEqual(7);
  expect(await contrastBetween(page, await token(page, '--tab-ink'), await token(page, '--deep')), 'bar labels').toBeGreaterThanOrEqual(7);
});

test('큰 글씨 at 360: the hole button hugs "5번" as it does at the normal size (v32)', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await open(page);
  const gap = async () => {
    await seed(page, {}, 4);
    await page.evaluate(() => document.fonts.ready);
    await atRest(page);
    await expect(page.locator('#hole-n')).toHaveText('5');
    return page.evaluate(() => {
      const range = document.createRange();
      range.selectNodeContents(document.querySelector('#hole-title')!);
      return document.querySelector('.hole-chev')!.getBoundingClientRect().left - range.getBoundingClientRect().right;
    });
  };
  const normal = await gap();
  await setBig(page, true);
  const big = await gap();
  expect(big - normal, `큰 글씨 ${big.toFixed(1)}px against ${normal.toFixed(1)}px`).toBeLessThanOrEqual(1);
});

/* ---------- v34: the capsules' + and − drawn on the capsule body, no disc behind them ---------- */

/** One club's + and − as laid out and painted: each glyph's box and stroke, and what is drawn behind it. */
const glyphsOf = (page: Page, key: string) => page.evaluate((k) => (['plus', 'minus'] as const).map((half) => {
  const step = document.querySelector(`.club-${k} .${half}`)!;
  const span = step.querySelector('span')!;
  const svg = span.querySelector('svg')!;
  const r = svg.getBoundingClientRect();
  const behind = [span, svg].map((el) => {
    const s = getComputedStyle(el);
    return [s.backgroundColor, s.borderTopWidth, s.borderTopStyle === 'none' ? 'none' : s.borderTopStyle, s.outlineStyle === 'none' ? '0px' : s.outlineWidth, s.boxShadow].join(' ');
  });
  return { half, x: r.x, y: r.y, width: r.width, height: r.height, stroke: getComputedStyle(svg).strokeWidth, behind };
}), key);
const NOTHING_BEHIND = ['rgba(0, 0, 0, 0) 0px none 0px none', 'rgba(0, 0, 0, 0) 0px none 0px none'];

for (const [width, height, big] of [[390, 844, false], [375, 553, false], [360, 640, false], [390, 844, true]] as const) {
  test.describe(`capsule glyphs on a ${width}×${height} phone${big ? ' in 큰 글씨' : ''} (v34)`, () => {
    test.use({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

    test('+ and − sit on the capsule body: nothing behind them, centred on its axis, placed alike in each half, one size and stroke throughout, 8px clear of the count', async ({ page }) => {
      await open(page);
      if (big) await setBig(page, true);
      // A stroke on every club, so each count shows and each − is live.
      for (const key of KEYS.기본) await tap(page, key);
      for (const mode of ['기본', '상세'] as const) {
        await page.getByRole('button', { name: mode, exact: true }).click();
        if (await page.locator('#split-tip').isVisible()) await page.locator('#split-tip').click();
        // 상세 splits the middle count: one 세컨 and one 어프로치 too, so neither shows 기본에서 기록.
        if (mode === '상세') for (const key of ['second', 'short']) await tap(page, key);
        await atRest(page);
        const first = (await glyphsOf(page, KEYS[mode][0]))[0];
        for (const key of KEYS[mode]) {
          const where = `${mode} ${key}`;
          const [plus, minus] = await glyphsOf(page, key);
          const pill = await rect(page, `.club-${key} .pill`);
          for (const g of [plus, minus]) {
            expect(g.behind, `${where} ${g.half}: nothing behind the glyph`).toEqual(NOTHING_BEHIND);
            expectAligned(g.x + g.width / 2, midX(pill), `${where} ${g.half}: on the capsule's axis`);
            expectAligned(g.width, first.width, `${where} ${g.half}: one width`);
            expectAligned(g.height, first.height, `${where} ${g.half}: one height`);
            expect(g.stroke, `${where} ${g.half}: one stroke`).toBe(first.stroke);
          }
          // The same distance from the capsule's end in each half.
          expectAligned(plus.y - pill.y, pill.y + pill.height - (minus.y + minus.height), `${where}: + and − placed alike`);
          const n = await rect(page, `#count-${key}`);
          expect(n.y - (plus.y + plus.height), `${where}: count clear of +`).toBeGreaterThanOrEqual(8);
          expect(minus.y - (n.y + n.height), `${where}: count clear of −`).toBeGreaterThanOrEqual(8);
        }
      }
    });
  });
}

test('the glyphs keep a 2px line or more in every mode and grow with 큰 글씨 (v34 critique)', async ({ page }) => {
  // The rendered line: the stroke in the icon's 24-unit grid times the glyph's size over 24.
  const line = (key: string) => page.locator(`.club-${key} .plus svg`).evaluate((svg) => {
    const r = svg.getBoundingClientRect();
    return { width: r.width, px: parseFloat(getComputedStyle(svg).strokeWidth) * r.width / 24 };
  });
  const sizes: Record<string, number> = {};
  await open(page);
  for (const [width, height] of [[390, 844], [375, 553]] as const) {
    await page.setViewportSize({ width, height });
    for (const big of [false, true]) {
      await setBig(page, big);
      for (const mode of ['기본', '상세'] as const) {
        await page.getByRole('button', { name: mode, exact: true }).click();
        if (await page.locator('#split-tip').isVisible()) await page.locator('#split-tip').click();
        await atRest(page);
        const g = await line(KEYS[mode][0]);
        const where = `${width}×${height} ${mode}${big ? ' 큰 글씨' : ''}`;
        expect(g.px, `${where}: line ${g.px.toFixed(2)}px`).toBeGreaterThanOrEqual(2);
        sizes[where] = g.width;
      }
    }
    for (const mode of ['기본', '상세']) {
      expect(sizes[`${width}×${height} ${mode} 큰 글씨`], `${width}×${height} ${mode}: 큰 글씨 draws larger glyphs`).toBeGreaterThan(sizes[`${width}×${height} ${mode}`] + 1);
    }
  }
});

/** A colour as painted over another (`seen`, opaque) and its own alpha: the capsule's strokes are see-through ink (v34). */
const overPaint = (page: Page, top: string, under: string) => page.evaluate(([t, u]) => {
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
  cv.clearRect(0, 0, 1, 1);
  cv.fillStyle = t;
  cv.fillRect(0, 0, 1, 1);
  const alpha = cv.getImageData(0, 0, 1, 1).data[3] / 255;
  cv.clearRect(0, 0, 1, 1);
  cv.fillStyle = u;
  cv.fillRect(0, 0, 1, 1);
  cv.fillStyle = t;
  cv.fillRect(0, 0, 1, 1);
  return { seen: `rgb(${[...cv.getImageData(0, 0, 1, 1).data].slice(0, 3).join(', ')})`, alpha };
}, [top, under] as const);

test('each glyph is see-through ink, one colour on both halves: 3:1 or more over its half at rest and pressed, and − at 0 fainter (v34)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  await tap(page, 'driver');
  await atRest(page);
  // v39: the half is a white tint on the card's glass, so glyph and half are seen over each of the card's grounds; the
  // worst counts.
  const grounds = await cardGrounds(page);
  const paint = async (half: string) => {
    const p = await page.evaluate((h) => {
      const step = document.querySelector(h)!;
      return { glyph: getComputedStyle(step.querySelector('svg')!).color, half: getComputedStyle(step).backgroundColor };
    }, half);
    let ratio = Infinity;
    for (const ground of grounds) {
      const under = (await overPaint(page, p.half, ground)).seen;
      ratio = Math.min(ratio, await contrastBetween(page, (await overPaint(page, p.glyph, under)).seen, under));
    }
    return { ...p, alpha: (await overPaint(page, p.glyph, grounds[0])).alpha, ratio };
  };
  // One see-through colour for + and −, so each takes the tone of the half it sits on (the user: blended, not solid ink).
  const plus = await paint('.club-driver .plus');
  const minus = await paint('.club-driver .minus');
  expect(minus.glyph, '+ and − one colour').toBe(plus.glyph);
  expect(plus.alpha, 'see-through').toBeLessThan(1);
  expect(plus.alpha, 'still ink, not a ghost').toBeGreaterThanOrEqual(0.5);
  for (const half of ['.club-driver .plus', '.club-driver .minus', '.club-approach .plus']) {
    const rest = await paint(half);
    expect(rest.ratio, `${half} at rest`).toBeGreaterThanOrEqual(3);
    const box = await rect(page, half);
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await atRest(page);
    const pressed = await paint(half);
    expect(pressed.half, `${half} fills while pressed`).not.toBe(rest.half);
    expect(pressed.glyph, `${half}: the same colour, now over the pressed fill`).toBe(rest.glyph);
    expect(pressed.ratio, `${half} pressed`).toBeGreaterThanOrEqual(3);
    // Let go off the capsule, so the press counts nothing.
    await page.mouse.move(4, 4, { steps: 4 });
    await page.mouse.up();
    await atRest(page);
    // A slower browser (WebKit) can hold past half a second while reading: then the long press's number picker is up,
    // over the next half. Put it away, choosing nothing.
    if (await page.locator('#numpick').isVisible()) {
      await page.keyboard.press('Escape');
      await expect(page.locator('#numpick')).toBeHidden();
    }
  }
  // At 0 the − is disabled: its glyph fainter and its half lighter, so it reads weaker than a live one.
  await expect(page.locator('.club-approach .minus')).toBeDisabled();
  const live = await paint('.club-driver .minus');
  const dead = await paint('.club-approach .minus');
  expect(dead.glyph).not.toBe(live.glyph);
  expect(dead.alpha).toBeLessThan(live.alpha);
  expect(dead.half).not.toBe(live.half);
  expect(dead.ratio).toBeLessThan(live.ratio);
});

// ---------- v36: 기록's penalty row and the menu, polished ----------

/** The colour the screen shows at one CSS pixel, read from a screenshot (v36): what is drawn there, whatever drew it. */
async function pixelAt(page: Page, x: number, y: number) {
  const png = await page.screenshot({ clip: { x: Math.floor(x), y: Math.floor(y), width: 1, height: 1 }, caret: 'initial' });
  return page.evaluate(async (src) => {
    const img = new Image();
    img.src = src;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    ctx.drawImage(img, 0, 0);
    return [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3);
  }, `data:image/png;base64,${png.toString('base64')}`);
}

/** The penalty row's buttons in document order, Tab's order: those shown (v39: 상세's hidden 빼기 is not reached by Tab). */
const penOrder = (page: Page) => page.locator('#pens button').evaluateAll((list) => list.filter((b) => getComputedStyle(b).display !== 'none').map((b) => b.id));

/** The menu as laid out: each group's heading and its rows (icon tile, title column, the title's and its line's size). */
const menuLayout = (page: Page) => page.locator('#menu').evaluate((menu) => {
  const box = (el: Element | null) => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.x, y: r.y, width: r.width, height: r.height };
  };
  return [...menu.querySelectorAll('.mg')].map((g) => ({
    heading: g.querySelector('.mg-h')?.textContent ?? null,
    head: box(g.querySelector('.mg-h')),
    rows: [...g.querySelectorAll('.mi')].map((row) => ({
      title: row.querySelector('.mi-t b')!.textContent,
      row: box(row)!,
      icon: box(row.querySelector('.ic'))!,
      text: box(row.querySelector('.mi-t'))!,
      titleSize: getComputedStyle(row.querySelector('.mi-t b')!).fontSize,
      lineSize: getComputedStyle(row.querySelector('.mi-t small')!).fontSize,
      grid: row.querySelector('.ic svg')?.getAttribute('viewBox') ?? null,
    })),
  }));
});

for (const [width, height] of [[360, 640], [375, 553], [390, 844]] as const) {
  test.describe(`기록's penalty row and the menu on a ${width}×${height} phone (v36)`, () => {
    // bypassCSP only because pixelAt reads a screenshot, and WebKit's screenshot adds a style of its own, which the
    // page's CSP would refuse and report (as the v32 badge test).
    test.use({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, bypassCSP: true });

    // v39 (the user: 상세's rows aligned): OB, 벙커 and 해저드 stand on the direction pad's far-left, 페어웨이 and far-right
    // lines (v36–v38: under the first three capsules) and keeps them there whatever the counts, with no 빼기 (the user's
    // call: it re-spread the row when it came in); 기본 has none.
    test('상세 stands OB, 벙커 and 해저드 on the pad’s lines with no 빼기, a penalty moves none of them; 기본 shows no penalties', async ({ page }) => {
      await open(page);
      await page.getByRole('button', { name: '상세', exact: true }).click();
      if (await page.locator('#split-tip').isVisible()) await page.locator('#split-tip').click();
      await atRest(page);
      const lines = await Promise.all(['far-left', 'fairway', 'far-right'].map((d) => rect(page, `#pad button[data-tee="${d}"]`)));
      const pens = ['#stake-ob', '#stake-bunker', '#stake-hazard'] as const;
      const before = await Promise.all(pens.map((s) => rect(page, `${s} .pen-icon`)));
      before.forEach((b, j) => expectAligned(midX(b), midX(lines[j]), `${pens[j]} on the pad's line`));
      await expect(page.locator('#pen-undo')).toBeHidden();
      // Tab goes the way the eye does, through the three alone.
      expect(await penOrder(page)).toEqual(['stake-ob', 'stake-bunker', 'stake-hazard']);
      // The first penalty brings no 빼기; OB, 벙커 and 해저드 keep their places, on one row.
      await tap(page, 'ob');
      await atRest(page);
      await expect(page.locator('#pen-undo')).toBeHidden();
      expect(await penOrder(page)).toEqual(['stake-ob', 'stake-bunker', 'stake-hazard']);
      for (const [j, s] of pens.entries()) {
        const now = await rect(page, `${s} .pen-icon`);
        expectAligned(now.x, before[j].x, `${s}: x after the first penalty`);
        expectAligned(midX(now), midX(lines[j]), `${s} still on the pad's line`);
        expectAligned((await rect(page, s)).y, (await rect(page, '#stake-ob')).y, `${s} on one row`);
      }
      // 기본 (v39): no penalty row at all; what 상세 counted still counts.
      await page.getByRole('button', { name: '기본', exact: true }).click();
      await atRest(page);
      await expect(page.locator('#pens')).toBeHidden();
      await expect(page.locator('#hole-strokes')).toHaveText('1');
    });

    test('멀리건 is two taps from 기록: 메뉴, then + on its row, which names the hole; nothing for it on the card', async ({ page }) => {
      await open(page);
      await atRest(page);
      await page.locator('#bar-menu').click();
      await expect(page.locator('#menu')).toBeVisible();
      await settled(page);
      // In sight as the sheet opens, without scrolling it.
      const sheet = await rect(page, '#menu');
      const plus = await rect(page, '#mulligan-plus');
      expect(plus.y, 'the + in sight').toBeGreaterThanOrEqual(sheet.y);
      expect(plus.y + plus.height, 'the + in sight').toBeLessThanOrEqual(sheet.y + sheet.height);
      await page.locator('#mulligan-plus').click();
      await expect(page.locator('#mulligan-count')).toHaveText('1');
      expect((await stored(page)).holes[0].mulligan).toBe(1);
      await expect(page.locator('#mulligan-title')).toHaveText('1번 홀 멀리건');
      await expect(page.locator('#mi-mulligan small')).toHaveText('타수에 넣지 않아요');
      // The menu's rhythm: its −, count and + on the icon tile's middle, 48px targets, the + ending where the switches end.
      const icon = await rect(page, '#mi-mulligan .ic');
      for (const s of ['#mulligan-minus', '#mulligan-count', '#mulligan-plus']) expectAligned(midY(await rect(page, s)), midY(icon), `${s} on the row's line`);
      for (const s of ['#mulligan-minus', '#mulligan-plus']) {
        const b = await rect(page, s);
        expect(Math.min(b.width, b.height), `${s}: a 48px target`).toBeGreaterThanOrEqual(48);
      }
      const sw = await rect(page, '#mi-big .sw');
      const p = await rect(page, '#mulligan-plus');
      expectAligned(p.x + p.width, sw.x + sw.width, 'the + ends where the switches end');
      // − takes it back, and stops at 0.
      await page.locator('#mulligan-minus').click();
      await expect(page.locator('#mulligan-count')).toHaveText('0');
      await expect(page.locator('#mulligan-minus')).toBeDisabled();
      await page.locator('#menu-close').click();
      await expect(page.locator('#menu')).toBeHidden();
      await expect(page.locator('#entry')).not.toContainText('멀리건');
    });

    // v39 (the user: as a sheet the menu covered the screen oddly): a centred modal, the whole screen dimmed behind it, the
    // island too (v36–v38: a sheet that stopped on the bar, which stayed lit). Where the island shows below it, a tap there
    // still goes on to the bar.
    test('the menu is a centred modal over a dimmed screen, 메뉴 marked; where the island shows, a tap on it goes on to the bar', async ({ page }) => {
      await open(page);
      await atRest(page);
      const bar = await rect(page, '#views');
      const edge = [bar.x + 3, bar.y + bar.height / 2] as const;   // the island's own ground, left of its first column
      const corner = [3, 3] as const;                               // the screen's top corner
      const barGround = await pixelAt(page, ...edge);
      const cornerGround = await pixelAt(page, ...corner);
      await page.locator('#bar-menu').click();
      await expect(page.locator('#menu')).toBeVisible();
      await settled(page);
      const sheet = await rect(page, '#menu');
      expectAligned(midX(sheet), width / 2, 'the menu centred across');
      // v51 (the user's call: the strip above it narrower): centred between 8px from the top and 32px from the foot,
      // at most that tall (it had kept 32px at both, at most 720px).
      expectAligned(midY(sheet), (8 + height - 32) / 2, 'the menu centred between 8px from the top and 32px from the foot');
      expectAligned(sheet.width, Math.min(360, width - 32), 'the menu min(360px, 100vw − 32px) wide');
      expect(sheet.height, 'the menu at most 100dvh − 40px tall').toBeLessThanOrEqual(height - 40 + 0.5);
      // The dim covers everything, the island included.
      expect(await pixelAt(page, ...edge), 'the island dims under the open menu').not.toEqual(barGround);
      expect(await pixelAt(page, ...corner), 'the screen dims').not.toEqual(cornerGround);
      await expect(page.locator('#bar-menu')).toHaveAttribute('aria-expanded', 'true');
      const menuButton = await rect(page, '#bar-menu');
      // The island's foot shows below the menu: a tap there lands on the bar (the backdrop passes it on).
      const foot = (sheet.y + sheet.height + bar.y + bar.height) / 2;
      expect(foot, 'some of the island shows below the menu').toBeGreaterThan(sheet.y + sheet.height);
      {
        // A tap on 메뉴 closes it: the focus back on 메뉴.
        await page.mouse.click(midX(menuButton), foot);
        await expect(page.locator('#menu')).toBeHidden();
        await expect(page.locator('#bar-menu')).toHaveAttribute('aria-expanded', 'false');
        await expect(page.locator('#bar-menu')).toBeFocused();
        // A tap on a view under the open menu closes it and opens that view: one tap, as with the menu closed.
        await page.locator('#bar-menu').click();
        await expect(page.locator('#menu')).toBeVisible();
        const card = await rect(page, '#tab-card');
        await page.mouse.click(midX(card), foot);
        await expect(page.locator('#menu')).toBeHidden();
        await expect(page.locator('#card-view')).toBeVisible();
        await expect(tab(page, '스코어카드')).toHaveAttribute('aria-selected', 'true');
        await page.locator('#bar-menu').click();
      }
      // The × closes it: on the title's line, ending where the rows end, named 닫기; the focus back on 메뉴.
      await settled(page);
      const x = await rect(page, '#menu-close');
      expectAligned(midY(x), midY(await rect(page, '#menu-title')), '× on the title\'s line');
      const sw = await rect(page, '#mi-big .sw');
      expectAligned(x.x + x.width, sw.x + sw.width, '× ends where the switches end');
      expect(Math.min(x.width, x.height)).toBeGreaterThanOrEqual(44);
      await expect(page.locator('#menu-close')).toHaveAccessibleName('닫기');
      await page.locator('#menu-close').click();
      await expect(page.locator('#menu')).toBeHidden();
      await expect(page.locator('#bar-menu')).toBeFocused();
    });

    test('the menu sorts its items by job: 라운드, 기록 보관 and 설정, then 앱 정보, in one icon family and one row rhythm', async ({ page }) => {
      await open(page);
      await page.locator('#bar-menu').click();
      await expect(page.locator('#menu')).toBeVisible();
      await settled(page);
      const groups = await menuLayout(page);
      expect(groups.map((g) => g.heading)).toEqual(['라운드', '기록 보관', '설정', null]);
      expect(groups.map((g) => g.rows.map((r) => r.title))).toEqual([['1번 홀 멀리건', '새 라운드', '코스 바꾸기'], ['결과 보내기', '백업과 복원'], ['큰 글씨', '대비 높게', '말로 입력'], ['앱 정보']]);
      // Each group is a region its heading names, for screen readers.
      for (const name of ['라운드', '기록 보관', '설정', '앱 정보']) await expect(page.locator('#menu').getByRole('region', { name, exact: true })).toHaveCount(1);
      const rows = groups.flatMap((g) => g.rows);
      for (const r of rows) {
        expectAligned(r.icon.x, rows[0].icon.x, `${r.title}: icon tile on one edge`);
        expect([r.icon.width, r.icon.height], `${r.title}: a 40px tile`).toEqual([40, 40]);
        expect(r.grid, `${r.title}: the icon family's 24-unit grid`).toBe('0 0 24 24');
        expectAligned(r.text.x, rows[0].text.x, `${r.title}: title on one edge`);
        expect([r.titleSize, r.lineSize], `${r.title}: a title over its line`).toEqual(['17px', '13px']);
        expect(r.row.height, `${r.title}: row height`).toBeGreaterThanOrEqual(64);
      }
      // The headings on the icons' edge, and one space between groups, before 앱 정보 too.
      for (const g of groups) if (g.head) expectAligned(g.head.x, rows[0].icon.x, `${g.heading}: heading on the icons' edge`);
      const gaps = groups.slice(1).map((g, i) => {
        const last = groups[i].rows[groups[i].rows.length - 1].row;
        return (g.head ?? g.rows[0].row).y - (last.y + last.height);
      });
      gaps.forEach((gap, i) => expectAligned(gap, gaps[0], `space before group ${i + 2}`));
      expect(gaps[0], 'groups stand apart').toBeGreaterThanOrEqual(12);
      // On a 390×844 phone the whole menu fits, 앱 정보 included (v51, the user's call: a row longer with 대비 높게, the
      // sheet's top stands nearer the screen's rather than scroll); a shorter screen scrolls it.
      if (height >= 800) expect(await page.locator('#menu').evaluate((el) => el.scrollHeight - el.clientHeight), 'the menu fits').toBeLessThanOrEqual(0);
    });
  });
}

// v51 (the user's call): with 대비 높게 the menu is a row longer, and its sheet's top stands nearer the screen's (8px, or
// the safe-area inset where a phone has one) rather than scroll on a 390×844 phone; its foot keeps 32px up, the
// island's foot showing under it. On the 360, 375 and 390 phones, as it is, in 큰 글씨, in a wider type and in 대비
// 높게: its rows on one grid, nothing cut or lying on another, the sheet inside those bounds, and the whole menu on the
// 390×844 phone where the type is not made longer.
test.describe('the menu on 360, 375 and 390 phones as it is, in 큰 글씨, a wider type and 대비 높게 (v51)', () => {
  // bypassCSP only to add the wider type's style.
  test.use({ isMobile: true, hasTouch: true, deviceScaleFactor: 2, bypassCSP: true });
  for (const [width, height] of [[360, 640], [375, 667], [390, 844]] as const) {
    for (const how of ['as it is', '큰 글씨', 'a wider type', '대비 높게'] as const) {
      test(`${width}×${height}, ${how}`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        if (how === '대비 높게') await page.emulateMedia({ contrast: 'more' });
        await open(page);
        if (how === '큰 글씨') await bigText(page);
        if (how === 'a wider type') await page.addStyleTag({ content: WIDER });
        await menu(page);
        await settled(page);
        if (how === '대비 높게') await expect(page.locator('body')).toHaveClass(/\bcontrast\b/);
        const rows = (await menuLayout(page)).flatMap((g) => g.rows);
        expect(rows.map((r) => r.title)).toContain('대비 높게');
        for (const r of rows) {
          within1px(r.icon.x, rows[0].icon.x, `${r.title}: icon tile on one edge`);
          within1px(r.text.x, rows[0].text.x, `${r.title}: title on one edge`);
        }
        expect(await layoutFaults(page, '#menu')).toEqual([]);
        const sheet = await spanOf(page, '#menu');
        expect(sheet.y, 'the sheet 8px or more below the screen’s top').toBeGreaterThanOrEqual(8 - 0.5);
        expect(sheet.y + sheet.height, 'the sheet’s foot 32px or more up, the island showing under it').toBeLessThanOrEqual(height - 32 + 0.5);
        if (height >= 800 && (how === 'as it is' || how === '대비 높게')) {
          expect(await page.locator('#menu').evaluate((el) => el.scrollHeight - el.clientHeight), 'the whole menu').toBeLessThanOrEqual(0);
        }
      });
    }
  }
});

test.describe('the 상세 row and the menu at 360 in 큰 글씨 and with wider type (v36)', () => {
  // bypassCSP only to add the widening style.
  test.use({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, bypassCSP: true });

  test('keep their places and cut no word', async ({ page }) => {
    await open(page);
    const check = async (where: string) => {
      await page.getByRole('button', { name: '상세', exact: true }).click();
      if (await page.locator('#split-tip').isVisible()) await page.locator('#split-tip').click();
      await atRest(page);
      // v39: on the pad's far-left, 페어웨이 and far-right lines, each name whole inside its 72px button and the card.
      const lines = await Promise.all(['far-left', 'fairway', 'far-right'].map((d) => rect(page, `#pad button[data-tee="${d}"]`)));
      const card = await rect(page, '#sheet');
      for (const [j, s] of ['#stake-ob', '#stake-bunker', '#stake-hazard'].entries()) {
        expectAligned(midX(await rect(page, `${s} .pen-icon`)), midX(lines[j]), `${where}: ${s} on the pad's line`);
        const [label, button] = [await rect(page, `${s} .pen-lbl`), await rect(page, s)];
        expect(label.x, `${where}: ${s}'s name inside its button`).toBeGreaterThanOrEqual(button.x - 0.5);
        expect(label.x + label.width, `${where}: ${s}'s name inside its button`).toBeLessThanOrEqual(button.x + button.width + 0.5);
        expect(label.x, `${where}: ${s}'s name inside the card`).toBeGreaterThanOrEqual(card.x);
        expect(label.x + label.width, `${where}: ${s}'s name inside the card`).toBeLessThanOrEqual(card.x + card.width);
        expect(await page.locator(`${s} .pen-lbl`).evaluate((e) => e.scrollWidth - e.clientWidth), `${where}: ${s}'s name whole`).toBeLessThanOrEqual(0);
      }
      await page.getByRole('button', { name: '기본', exact: true }).click();
      await page.locator('#bar-menu').click();
      await expect(page.locator('#menu')).toBeVisible();
      await settled(page);
      for (const s of ['#mulligan-title', '#mi-mulligan small', '#menu .mg-h']) {
        for (const el of await page.locator(s).all()) expect(await el.evaluate((e) => e.scrollWidth - e.clientWidth), `${where}: ${s} whole`).toBeLessThanOrEqual(0);
      }
      const icon = await rect(page, '#mi-mulligan .ic');
      for (const s of ['#mulligan-minus', '#mulligan-count', '#mulligan-plus']) expectAligned(midY(await rect(page, s)), midY(icon), `${where}: ${s} on the row's line`);
      const groups = await menuLayout(page);
      const rows = groups.flatMap((g) => g.rows);
      for (const r of rows) {
        expectAligned(r.icon.x, rows[0].icon.x, `${where}: ${r.title}: icon tile on one edge`);
        expectAligned(r.text.x, rows[0].text.x, `${where}: ${r.title}: title on one edge`);
      }
      for (const g of groups) if (g.head) expectAligned(g.head.x, rows[0].icon.x, `${where}: ${g.heading} on the icons' edge`);
      await page.locator('#menu-close').click();
      await expect(page.locator('#menu')).toBeHidden();
    };
    await setBig(page, true);
    await check('큰 글씨');
    await setBig(page, false);
    await page.addStyleTag({ content: WIDER });
    await check('wider type');
  });
});

/* ---------- v35: 지난 라운드 열기 and 코스 선택 in stage 4's frame, and the drawing's leftovers from the v33 critique ---------- */

/** A past round on Everis on `date`, kept (closed), with every hole played. */
const keptRound = (date: string) => ({
  version: 1, date, current: 17, closed: true,
  holes: Array.from({ length: 18 }, () => ({ par: 4, driver: 1, approach: 1, putts: 2, ob: 0, mulligan: 0 })),
  course: { id: 'everis', name: '에버리스 골프리조트', front: '새별', back: '레이크' },
});

for (const [width, height] of [[360, 640], [375, 553], [390, 844]] as const) {
  test.describe(`지난 라운드 열기 in 기록’s frame on a ${width}×${height} phone (v35)`, () => {
    test.use({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

    // v39: the dialog's own deep ground with white type (its tokens retinted as the other screens'), the header held at
    // the top on that ground so 닫기 stays in reach, 닫기 light glass as 파 수정 (v35–v38: a ghost over a paper sheet).
    test('a past round opens under a deep header held at the top, its day on the top bar’s line and 닫기 light glass on the right, the round in white on the deep', async ({ page }) => {
      await page.goto('/');
      await seedAudit(page);
      await atRest(page);
      const line = midY(await rect(page, '.app > .home-link'));
      const [deep, onDark] = [await token(page, '--deep'), await token(page, '--on-dark')];
      await tab(page, '지난 라운드').tap();
      await pastItems(page).first().tap();
      await expect(page.locator('#past')).toBeVisible();
      await settled(page);
      expect(await page.locator('#past .sc-top').evaluate((el) => getComputedStyle(el).backgroundColor), 'the header').toBe(deep);
      expect(await page.locator('#past').evaluate((el) => getComputedStyle(el).backgroundColor), 'the ground').toBe(deep);
      expect(await page.locator('#past-title').evaluate((el) => getComputedStyle(el).color), 'the title').toBe(onDark);
      // The round's own type white on the deep, its headings and totals too (they kept the paper's ink, 1.1:1).
      for (const sel of ['#past', '#past .past-body > h3', '#past .tot h3']) {
        const [c] = await contrastOf(page, [{ sel, min: 4.5, unders: [deep] }]);
        expect(c.ratio!, `${sel} on the deep`).toBeGreaterThanOrEqual(4.5);
      }
      await expect(page.locator('#past-title')).toHaveText(/^\d{1,2}월 \d{1,2}일 라운드$/);
      await expect(page.locator('#past-course')).toHaveText('에버리스 골프리조트 새별·레이크');
      const title = await rect(page, '#past .sc-title');
      expectAligned(midY(title), line, 'title on the top bar’s line');
      expectAligned(midX(title), width / 2, 'title centred');
      // 닫기 in the right-hand action's place (파 수정's), light glass with white letters and no shadow, a 48px target.
      const close = await rect(page, '#past-close');
      expectAligned(close.x + close.width, width - 16, '닫기 on the right inset');
      expectAligned(midY(close), line, '닫기 on the line');
      expect(Math.min(close.width, close.height), '닫기: a 48px target').toBeGreaterThanOrEqual(48);
      expect(close.x, '닫기 clear of the title').toBeGreaterThanOrEqual(title.x + title.width - 0.5);
      expect(await page.locator('#past-close').evaluate((el) => ({ background: getComputedStyle(el).backgroundColor, shadow: getComputedStyle(el).boxShadow, color: getComputedStyle(el).color })))
        .toEqual({ background: KEY, shadow: KEY_RING, color: 'rgb(244, 247, 240)' });   // v56: a key (light glass until v55)
      // The round right under the header, across the screen, clear so the deep shows.
      const head = await rect(page, '#past .sc-top');
      const body = await rect(page, '#past > .sc-body');
      expect(await page.locator('#past > .sc-body').evaluate((el) => getComputedStyle(el).backgroundColor), 'the body').toBe('rgba(0, 0, 0, 0)');
      expectAligned(body.y, head.y + head.height, 'the round right under the header');
      expectAligned(body.x, 0, 'the round from the left edge');
      expectAligned(body.width, width, 'the round across the screen');
      // Held at the top while the round scrolls under it; nothing scrolls sideways.
      await page.locator('#past').evaluate((el) => el.scrollTo(0, el.scrollHeight));
      await settled(page);
      expectAligned((await rect(page, '#past .sc-title')).y, title.y, 'title held while scrolled');
      expect(await page.locator('#past').evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
    });
  });
}

test('names a past round by its day as 스코어카드 does, the year joining its course when it is from another year (v35)', async ({ page }) => {
  await open(page);
  const year = await page.evaluate(() => new Date().getFullYear());
  await page.evaluate(([key, list]) => localStorage.setItem(key as string, JSON.stringify(list)), [HISTORY_KEY, [
    { id: 'this-year', endedAt: Date.parse(`${year}-01-01T18:00:00`), round: keptRound(`${year}-01-01`) },
    { id: 'last-year', endedAt: Date.parse(`${year - 1}-06-14T18:00:00`), round: keptRound(`${year - 1}-06-14`) },
  ]] as const);
  await page.reload();
  await showPast(page);
  await pastItems(page).nth(0).click();
  await expect(page.locator('#past-title')).toHaveText('1월 1일 라운드');
  await expect(page.locator('#past-course')).toHaveText('에버리스 골프리조트 새별·레이크');
  await page.locator('#past-close').click();
  await expect(page.locator('#past')).toBeHidden();
  await pastItems(page).nth(1).click();
  await expect(page.locator('#past-title')).toHaveText('6월 14일 라운드');
  await expect(page.locator('#past-course')).toHaveText(`${year - 1}년, 에버리스 골프리조트 새별·레이크`);
});

for (const [width, height] of [[360, 640], [375, 553], [375, 667], [390, 844]] as const) {
  test.describe(`코스 선택 in the frame on a ${width}×${height} phone (v35)`, () => {
    test.use({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

    test('홈 and 취소 on the top bar’s line as on every view, the question its one title, the list and the nines whole', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('#picker')).toBeVisible();
      await settled(page);
      // v56 (the user's call: "어디서 치세요?" read as childish): the first screen's title is the English word Course,
      // marked as English so a screen reader says it as one.
      await expect(page.locator('#picker-title')).toHaveText('Course');
      await expect(page.locator('#picker-title')).toHaveAttribute('lang', 'en');
      // v37: on the first visit 홈 hides with 취소 (it opens 기록, and there is no round yet); its slot is the views' 홈's box.
      await expect(page.locator('#picker .picker-home')).toBeHidden();
      const views = await rect(page, '.app > .home-link');
      const home = views;
      const line = midY(views);
      const title = await rect(page, '#picker-title');
      const text = await textBox(page, '#picker-title');
      const size = await page.locator('#picker-title').evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
      if (height >= 700) {
        // A tall phone: the question a large title under the bar's line at the left inset, the app's name on the line.
        expect(size).toBe(34);
        expectAligned(text.x, 16, 'title on the inset');
        expect(title.y, 'title under the bar’s line').toBeGreaterThanOrEqual(home.y + home.height - 0.5);
        await expect(page.locator('#picker .pk-brand')).toBeVisible();
        const brand = await textBox(page, '#picker .pk-brand');
        expectAligned(midY(brand), line, 'the app’s name on the line');
        expectAligned(midX(await rect(page, '#picker .pk-brand')), width / 2, 'the app’s name centred');
      } else {
        // Shorter: the question in the middle of the bar's line, as every view's title, at 22px.
        expect(size).toBe(22);
        expectAligned(midY(text), line, 'title on the line');
        expectAligned(midX(text), width / 2, 'title centred');
        expect(text.x, 'title clear of 홈').toBeGreaterThanOrEqual(home.x + home.width);
        await expect(page.locator('#picker .pk-brand')).toBeHidden();
      }
      // v52 (the user's call): a first visit shows the home screen's line over the list, and on a short phone the chosen
      // course's nines may scroll in their sheet while it is there (23–71px). The list keeps its row and a half, the two
      // buttons stay whole on the screen and uncovered, and the sheet scrolled to its end shows 후반 and the course's line
      // whole, so nothing is cut for good.
      const nines = () => page.locator('.pk-scroll').evaluate((el) => el.scrollHeight - el.clientHeight);
      await expect(page.locator('#pk-home')).toBeVisible();
      expect((await rect(page, '#picker-list')).height, 'the list, with the line').toBeGreaterThanOrEqual(96);
      for (const button of ['#picker-enter', '#picker-start']) {
        const whole = await page.locator(button).evaluate((el) => {
          const r = el.getBoundingClientRect();
          const inside = r.top >= -0.5 && r.left >= -0.5 && r.bottom <= innerHeight + 0.5 && r.right <= innerWidth + 0.5;
          // Its middle and the middles of its four sides, just in (its rounded corners are not its own to a press).
          const [cx, cy] = [r.left + r.width / 2, r.top + r.height / 2];
          const points = [[cx, cy], [r.left + 3, cy], [r.right - 3, cy], [cx, r.top + 3], [cx, r.bottom - 3]];
          const covered = points.filter(([x, y]) => {
            const at = document.elementFromPoint(x, y);
            return !(at && (at === el || el.contains(at)));
          }).length;
          return { inside, covered };
        });
        expect(whole, `${button} whole and uncovered, with the line`).toEqual({ inside: true, covered: 0 });
      }
      if ((await nines()) > 1) {
        await page.locator('.pk-scroll').evaluate((el) => { el.scrollTop = el.scrollHeight; });
        for (const part of ['#picker-chosen .nine-row:has(#picker-back-label)', '#picker-chosen .small']) {
          const shown = await page.locator(part).evaluate((el) => {
            const r = el.getBoundingClientRect();
            const s = el.closest('.pk-scroll')!.getBoundingClientRect();
            return r.top >= s.top - 0.5 && r.bottom <= s.bottom + 0.5;
          });
          expect(shown, `${part} whole at the sheet's end`).toBe(true);
        }
        await page.locator('.pk-scroll').evaluate((el) => { el.scrollTop = 0; });
      }
      // Without the line (put away with 알겠어요, with no reload, and on any later visit) the list keeps a row and a half,
      // and the chosen course's sheet shows its nines whole, as since v35.
      await page.locator('#pk-home').click();
      await page.locator('#hs-ok').click();
      await expect(page.locator('#pk-home')).toBeHidden();
      await settled(page);
      expect((await rect(page, '#picker-list')).height, 'the list').toBeGreaterThanOrEqual(96);
      expect(await nines(), 'the nines whole').toBeLessThanOrEqual(1);
      await page.reload();
      await expect(page.locator('#picker')).toBeVisible();
      await expect(page.locator('#pk-home')).toBeHidden();
      await settled(page);
      expect((await rect(page, '#picker-list')).height, 'the list').toBeGreaterThanOrEqual(96);
      expect(await nines(), 'the nines whole').toBeLessThanOrEqual(1);
      // The question and 이 코스로 시작 lead: the title is the largest text on the screen.
      const largest = await page.locator('#picker').evaluate((d) => Math.max(...[...d.querySelectorAll('*')].filter((el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim()) && el.getBoundingClientRect().width).map((el) => parseFloat(getComputedStyle(el).fontSize))));
      expect(largest).toBe(size);
      // From the menu's 새 라운드: 취소 at the right inset on the same line, a ghost (no fill or shadow); 홈 stays at the left.
      await page.getByRole('button', { name: '이 코스로 시작' }).tap();
      await page.getByRole('button', { name: '메뉴' }).first().tap();
      await page.locator('#menu .mi', { hasText: '새 라운드' }).tap();
      await page.locator('#new-round').tap();
      await expect(page.locator('#picker-cancel')).toBeVisible();
      await expect(page.locator('#picker .picker-home')).toBeVisible();
      await settled(page);
      // 홈 in the box of the views' own 홈 under the picker: the top left, on the top bar's line, a 48px target, no fill.
      const shown = await rect(page, '#picker .picker-home');
      for (const k of ['x', 'y', 'width', 'height'] as const) expectAligned(shown[k], views[k], `홈 ${k} as on every view`);
      expect(await page.locator('#picker .picker-home').evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgba(0, 0, 0, 0)');
      const cancel = await rect(page, '#picker-cancel');
      expectAligned(cancel.x + cancel.width, width - 16, '취소 on the right inset');
      expectAligned(midY(cancel), line, '취소 on the line');
      expect(Math.min(cancel.width, cancel.height), '취소: a 48px target').toBeGreaterThanOrEqual(48);
      // A ghost until v55; since v56 (the user's pick of 시안 C) a key, as every header's action (파 수정, 닫기, 넣기) is.
      expect(await page.locator('#picker-cancel').evaluate((el) => ({ background: getComputedStyle(el).backgroundColor, shadow: getComputedStyle(el).boxShadow })))
        .toEqual({ background: KEY, shadow: KEY_RING });
      if (height < 700) expect((await textBox(page, '#picker-title')).x + (await textBox(page, '#picker-title')).width, 'title clear of 취소').toBeLessThanOrEqual(cancel.x);
      expect(await sideScroll(page)).toBe(0);
    });
  });
}

test.describe('코스 선택’s title with wider type at 360 (v35)', () => {
  // bypassCSP only to add the widening style.
  test.use({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, bypassCSP: true });

  test('stays on one line in the middle of the bar’s line, clear of 홈 and 취소', async ({ page }) => {
    await open(page);
    await page.getByRole('button', { name: '메뉴' }).first().tap();
    await page.locator('#menu .mi', { hasText: '새 라운드' }).tap();
    await page.locator('#new-round').tap();
    await expect(page.locator('#picker-cancel')).toBeVisible();
    await page.addStyleTag({ content: WIDER });
    await settled(page);
    const text = await textBox(page, '#picker-title');
    const home = await rect(page, '#picker .picker-home');
    const cancel = await rect(page, '#picker-cancel');
    expect(text.height, 'one line').toBeLessThan(22 * 1.6);
    expect(text.x, 'clear of 홈').toBeGreaterThanOrEqual(home.x + home.width);
    expect(text.x + text.width, 'clear of 취소').toBeLessThanOrEqual(cancel.x);
    expectAligned(midY(text), midY(home), 'on the line');
  });
});

/** The box of the text inside `selector` (its line boxes), not of the element round it. */
const textBox = (page: Page, selector: string) => page.locator(selector).first().evaluate((el) => {
  const range = document.createRange();
  range.selectNodeContents(el);
  const r = range.getBoundingClientRect();
  return { x: r.x, y: r.y, width: r.width, height: r.height };
});

test('fades the water 새별 7 does not play over and keeps the water it carries in full colour, one shore line round both (v35)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  await pickHole(page, 6);
  const course = page.locator('#course');
  await expect(course).toHaveAttribute('data-art', 'osm');
  await settled(page);
  const [water, far, deep, rough] = [await token(page, '--water'), await token(page, '--water-far'), await token(page, '--deep'), await token(page, '--rough')];
  // v39: once the ground is painted these shapes are clear over the paint (the painter draws one water); the flat drawing
  // they make until then, and wherever the paint does not come, keeps v35's fade. Read with the paint set aside.
  await expect(course).toHaveClass(/painted/);
  await course.evaluate((el) => el.classList.remove('painted'));
  const fill = (selector: string) => course.locator(selector).first().evaluate((el) => getComputedStyle(el).fill);
  expect(await fill(':scope > .pond > .water-far')).toBe(far);
  expect(await fill(':scope > .pond > .water')).toBe(water);
  expect(await course.locator(':scope > .pond > .shore').first().evaluate((el) => ({ fill: getComputedStyle(el).fill, stroke: getComputedStyle(el).stroke }))).toEqual({ fill: 'none', stroke: deep });
  // Quieter, not another colour: the far tint is the water's, nearer the rough.
  const lum = (c: string) => {
    const [r, g, b] = c.match(/\d+/g)!.map(Number).map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a: string, b: string) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
  expect(ratio(far, rough)).toBeLessThan(ratio(water, rough));
  expect(ratio(far, rough)).toBeGreaterThan(1.2);
  // Painted again, the drawing over the paint keeps to its ten paints.
  await course.evaluate((el) => el.classList.add('painted'));
  const m = await drawingMakeup(page);
  expect(m.paints.length, m.paints.join(' | ')).toBeLessThanOrEqual(10);
});

// v39 (main.ts: "no green window; the painted hole is large enough to read the green in place"): v35's window with the
// green up close is gone at every size; the green is read in place, in the band, clear of the credit and the chips.
test('shows the green in place, no window up close: in the band, clear of the credit, at 390×844 and at 375×667 (v35 window gone in v39)', async ({ page }) => {
  for (const [width, height] of [[390, 844], [375, 667]] as const) {
    await page.setViewportSize({ width, height });
    if (width === 390) await open(page);
    const course = page.locator('#course');
    await expect(course).toHaveAttribute('data-art', 'osm');
    await settled(page);
    await expect(course.locator('.inset'), `${width}×${height}: no window`).toHaveCount(0);
    // The resize redraws the hole; under load that can land after the lines above (as v32 found).
    await expect.poll(async () => (await shapeBox(course.locator(':scope > .green'))).width, `${width}×${height}: redrawn`).toBeGreaterThan(0);
    await atRest(page);
    // On a slow runner the green was read mid-redraw (CI: y 0 at 375×667): wait until two reads 100ms apart agree.
    let last = '';
    await expect.poll(async () => {
      const box = JSON.stringify(await shapeBox(course.locator(':scope > .green')));
      const same = box === last;
      last = box;
      return same;
    }, { message: `${width}×${height}: green at rest`, intervals: [100] }).toBe(true);
    const band = await visibleBand(page);
    const green = await shapeBox(course.locator(':scope > .green'));
    expect(green.y, `${width}×${height}: green under the chips`).toBeGreaterThanOrEqual(band.y0 - 0.5);
    expect(green.y + green.height, `${width}×${height}: green above the switcher`).toBeLessThanOrEqual(band.y1 + 0.5);
    expect(green.x, `${width}×${height}: green in the band`).toBeGreaterThanOrEqual(band.x0 - 0.5);
    expect(green.x + green.width, `${width}×${height}: green in the band`).toBeLessThanOrEqual(band.x1 + 0.5);
    // Large enough to read in place: at least 16px across (v35's window drew it at twice its size where it was smaller).
    expect(Math.max(green.width, green.height), `${width}×${height}: green size`).toBeGreaterThanOrEqual(16);
    const credit = (await page.locator('#osm-credit').boundingBox())!;
    const apart = credit.x + credit.width <= green.x + 0.5 || green.x + green.width <= credit.x + 0.5 || credit.y + credit.height <= green.y + 0.5 || green.y + green.height <= credit.y + 0.5;
    expect(apart, `${width}×${height}: green off the credit`).toBe(true);
  }
});

test('홈 opens 기록 from every view and from the picker mid-round, and never leaves the app (v37)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  const home = page.locator('.app > .home-link');
  await expect(home).toHaveAccessibleName(/기록/);
  for (const name of ['스코어카드', '지난 라운드'] as const) {
    await tab(page, name).click();
    await expect(tab(page, name)).toHaveAttribute('aria-selected', 'true');
    await home.click();
    await expect(tab(page, '기록'), `from ${name}`).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('#entry')).toBeVisible();
  }
  // On 기록 it stays put.
  await home.click();
  await expect(page.locator('#entry')).toBeVisible();
  // The picker opened mid-round: 홈 closes it back to 기록, the round as it was.
  await tap(page, 'driver');
  await menu(page, '코스 바꾸기');
  await page.getByRole('button', { name: '다른 코스 고르기' }).click();
  await expect(page.locator('#picker')).toBeVisible();
  await page.locator('#picker-home').click();
  await expect(page.locator('#picker')).toBeHidden();
  await expect(page.locator('#entry')).toBeVisible();
  await expect(count(page, 'driver')).toHaveText('1');
  expect(page.url()).not.toContain('carpenta.github.io/#');
  expect(new URL(page.url()).pathname).toBe('/');
});

/* ---------- v39: what the redesign added, held on its own ---------- */

// v39 (DESIGN: "a sideways swipe over the hole also moves"): the band where the hole is drawn takes the swipe too, not
// only the card.
test('a sideways swipe over the drawn hole moves to the next or previous hole (v39)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  await settled(page);
  const band = await visibleBand(page);
  const y = (band.y0 + band.y1) / 2;
  const swipe = async (from: number, dx: number) => {
    await page.mouse.move(from, y);
    await page.mouse.down();
    await page.mouse.move(from + dx / 2, y + 3, { steps: 4 });
    await page.mouse.move(from + dx, y + 6, { steps: 4 });
    await page.mouse.up();
    await expect(page.locator('.ghost')).toHaveCount(0);
  };
  await swipe(300, -180);
  await expect(page.locator('#hole-title')).toHaveText('2번 홀');
  await swipe(90, 180);
  await expect(page.locator('#hole-title')).toHaveText('1번 홀');
  // Nothing was recorded by moving.
  expect((await stored(page)).holes.slice(0, 2).every((h: Record<string, number>) => h.driver + h.approach + h.putts === 0)).toBe(true);
});

// v39 (the user: tap the length to see the other tees too): on a course that gives several tees the length chip opens a
// list of every tee, its colour dot, name and length; where the course gives one length (에버리스) there is nothing to open.
test('the length chip lists every tee with its name and length on 블랙스톤, and is not a button on 에버리스 (v39)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  await expect(page.locator('#dist-btn')).toBeDisabled();
  await page.locator('#dist-btn').click({ force: true });
  await expect(page.locator('#tees-pop')).toBeHidden();
  // A fresh start, so the picker comes up for the other course.
  await page.evaluate(() => localStorage.clear());
  await openCourse(page, '블랙스톤', '블랙스톤 제주');
  const chip = page.locator('#dist-btn');
  await expect(chip).toBeEnabled();
  await expect(chip).toHaveAttribute('aria-expanded', 'false');
  await expect(chip).toHaveAccessibleName(/티별 거리 보기$/);
  await chip.click();
  const pop = page.locator('#tees-pop');
  await expect(pop).toBeVisible();
  await expect(chip).toHaveAttribute('aria-expanded', 'true');
  const rows = pop.locator('#tee-list li');
  // 블랙스톤 제주 노스 1: five tees, each a dot, its name and its length in metres.
  await expect(rows).toHaveCount(5);
  expect(await rows.evaluateAll((list) => list.map((li) => `${li.querySelector('.tee-name')!.textContent} ${li.querySelector('b')!.textContent}`)))
    .toEqual(['화이트 352 m', '블랙 417 m', '블루 399 m', '옐로 314 m', '레드 296 m']);
  for (const dot of await rows.locator('.tee-dot').all()) expect((await dot.boundingBox())!.width).toBeGreaterThan(0);
  // Under the chip row, inside the screen; Escape closes it and gives the focus back to the chip.
  const [box, row] = [(await pop.boundingBox())!, await rect(page, '#hole-info')];
  expect(box.y).toBeGreaterThanOrEqual(row.y + row.height);
  expect(box.x + box.width).toBeLessThanOrEqual(390);
  await page.keyboard.press('Escape');
  await expect(pop).toBeHidden();
  await expect(chip).toBeFocused();
  await expect(chip).toHaveAttribute('aria-expanded', 'false');
});

// v39 (the user: "가운데 홀번호를 나타내는 원", "text 위치가 엉망임"): the hole number and 번 홀 stay inside the ring's circle,
// one- and two-digit holes, at every phone width and in 큰 글씨.
for (const [width, height] of [[360, 640], [375, 667], [390, 844]] as const) {
  test(`keeps the ring's number and 번 홀 inside its circle at ${width}×${height}, in 큰 글씨 too (v39)`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await open(page);
    for (const big of [false, true]) {
      await setBig(page, big);
      for (const hole of [0, 9, 17]) {
        await seedHoles(page, {}, hole);
        await atRest(page);
        const where = `${big ? '큰 글씨 ' : ''}hole ${hole + 1}`;
        await expect(page.locator('#hole-n')).toHaveText(String(hole + 1));
        const inside = await page.evaluate(() => {
          const ring = document.getElementById('hole-btn')!.getBoundingClientRect();
          const [cx, cy, r] = [ring.x + ring.width / 2, ring.y + ring.height / 2, Math.min(ring.width, ring.height) / 2];
          return ['#hole-n', '#hole-title .hole-u'].map((s) => {
            // Each box is trimmed to its letters' cap height and baseline (text-box), so its corners are the ink's.
            const b = document.querySelector(s)!.getBoundingClientRect();
            return { s, clear: r - Math.max(...[[b.left, b.top], [b.right, b.top], [b.left, b.bottom], [b.right, b.bottom]].map(([x, y]) => Math.hypot(x - cx, y - cy))) };
          });
        });
        for (const { s, clear } of inside) expect(clear, `${where}: ${s} inside the circle`).toBeGreaterThanOrEqual(0);
        await expect(page.locator('#hole-title .hole-u')).toHaveText('번 홀');
      }
    }
  });
}

// v39: the badge's number is white on map glass whatever the score (the triple's deep ink vanished there), lime at par,
// a soft red under it; 3:1 or more on the painted course under it for every mark.
test('the badge’s number stands 3:1 or more off the course under it for every mark (v39)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  const marks: [string, Record<string, number>][] = [
    ['eagle', { driver: 1, approach: 0, putts: 1 }], ['birdie', { driver: 1, approach: 1, putts: 1 }], ['par', { driver: 1, approach: 1, putts: 2 }],
    ['bogey', { driver: 1, approach: 2, putts: 2 }], ['double', { driver: 1, approach: 3, putts: 2 }], ['triple', { driver: 1, approach: 4, putts: 2 }],
    ['진행', { driver: 1, approach: 1, putts: 0 }], ['none', { driver: 0, approach: 0, putts: 0 }],
  ];
  const found: string[] = [];
  for (const [mark, hole] of marks) {
    await seedHoles(page, { 0: { par: 4, ...hole } }, 0);
    await settled(page);
    await atRest(page);
    const [c] = await contrastOf(page, [{ sel: '#hole-strokes', min: 3, unders: ['paint'] }]);
    if (c.ratio === null || c.ratio < 3) found.push(`${mark}: ${c.ratio?.toFixed(2)}`);
  }
  expect(found).toEqual([]);
});

/**
 * v42 (the user's call): a lime glow marks where you are (the hole ring) and what to do next (마침) and nothing else; a
 * chosen tab, mode or pane keeps its lime dot or line with no glow. Every element and its ::before and ::after are read:
 * a glow is a lime shadow with no offset, a blur and at least 25% alpha (the panels' 10–12% halo is their tint).
 */
const glowing = (page: Page) => page.evaluate(() => {
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
  const rgba = (css: string) => {
    cv.clearRect(0, 0, 1, 1);
    cv.fillStyle = 'rgba(0,0,0,0)';
    cv.fillStyle = css;
    cv.fillRect(0, 0, 1, 1);
    const d = cv.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2], d[3] / 255];
  };
  const isGlow = (shadow: string) => shadow !== 'none' && shadow.split(/,(?![^(]*\))/).some((layer) => {
    if (/\binset\b/.test(layer)) return false;
    const colour = /(rgba?\([^)]*\)|color\([^)]*\)|oklab\([^)]*\)|oklch\([^)]*\)|#[0-9a-f]+)/i.exec(layer)?.[1];
    const lengths = layer.replace(colour ?? '', '').trim().split(/\s+/).map(parseFloat);
    if (!colour || lengths.length < 3 || lengths[0] !== 0 || lengths[1] !== 0 || !(lengths[2] > 0)) return false;
    const [r, g, b, a] = rgba(colour);
    return Math.abs(r - 196) <= 8 && Math.abs(g - 224) <= 8 && Math.abs(b - 79) <= 8 && a >= 0.25;
  });
  const seen = (el: Element) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  };
  const name = (el: Element) => (el.id ? `#${el.id}` : `${el.tagName.toLowerCase()}.${[...el.classList].join('.')}`);
  const out: string[] = [];
  for (const el of document.querySelectorAll('body *')) {
    if (!seen(el)) continue;
    if (isGlow(getComputedStyle(el).boxShadow)) out.push(name(el));
    for (const p of ['::before', '::after']) {
      const s = getComputedStyle(el, p);
      if (s.content !== 'none' && s.display !== 'none' && isGlow(s.boxShadow)) out.push(`${name(el)}${p}`);
    }
  }
  return out;
});

// v46 (the user: "홀 링에만 남기기"): the main action lost its glow too; the ring alone says where you are.
test('only the hole ring glows; main actions, chosen tabs, modes and panes are lime without a glow (v42, v46)', async ({ page }) => {
  await open(page);
  await settled(page);
  // 기록 on hole 1: the ring alone (the island's chosen dot and the card's mode line are lime, unlit).
  expect(await glowing(page)).toEqual(['#hole-btn']);
  await page.getByRole('button', { name: '상세', exact: true }).click();
  await settled(page);
  expect(await glowing(page)).toEqual(['#hole-btn']);
  await page.getByRole('button', { name: '기본', exact: true }).click();
  // 스코어카드: nothing glows, its main action (n번 홀 기록하기) included; its line and score ring are unlit.
  await tap(page, 'driver');
  await showCard(page);
  await settled(page);
  expect(await glowing(page)).toEqual([]);
  // The last hole: the ring alone; › as 마침 keeps its lime edge, unlit.
  await pickHole(page, 17);
  await settled(page);
  await expect(page.locator('#next-hole')).toHaveClass(/finish/);
  expect(await glowing(page)).toEqual(['#hole-btn']);
});

/*
 * v43 (the user's calls): the backup card asks after a round is kept only when nothing was ever backed up, five or more
 * rounds were kept since the last backup, or that backup is thirty or more days old; the menu's 백업과 복원 says how
 * many rounds are kept and when the last backup was; the backup panel says what the file holds and, opened from the
 * home screen, whether the browser keeps this site's storage.
 */
/** Finishes the round being recorded with one hole and keeps it in 지난 라운드. */
async function keepOneHole(page: Page) {
  await seed(page, { 0: { driver: 1, approach: 1, putts: 2 } }, 1);
  await showCard(page);
  await page.locator('#finish-round').click();
  await page.getByRole('button', { name: '그대로 마치기' }).click();
  await page.getByRole('button', { name: '지난 라운드에 보관' }).click();
  await expect(page.locator('#hist-view')).toBeVisible();
}
/** Writes the last-backup mark into the prefs, `daysAgo` before today, and reloads. */
async function markBackup(page: Page, daysAgo: number, rounds: number) {
  await page.evaluate(([key, ago, n]) => {
    const d = new Date();
    d.setDate(d.getDate() - (ago as number));
    const at = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const prefs = JSON.parse(localStorage.getItem(key as string) ?? '{}');
    localStorage.setItem(key as string, JSON.stringify({ ...prefs, backedUpAt: at, backedUpRounds: n }));
  }, [PREFS_KEY, daysAgo, rounds] as const);
  await page.reload();
}
const backupLine = (page: Page) => page.locator('#mi-backup-sub');

test('the backup card asks after the first kept round; saving shows in the menu as today (v43)', async ({ page }) => {
  await open(page);
  await menu(page);
  await expect(backupLine(page)).toHaveText('기록을 파일로 옮겨요');
  await closeMenu(page);
  await keepOneHole(page);
  await expect(page.locator('#backup-card')).toBeVisible();
  await menu(page);
  await expect(backupLine(page)).toHaveText('보관한 라운드 1개 · 아직 백업하지 않았어요');
  await expect(backupLine(page)).toHaveClass(/backup-old/);
  await closeMenu(page);
  const download = page.waitForEvent('download');
  await page.locator('#bk-save').click();
  await download;
  await menu(page);
  await expect(backupLine(page)).toHaveText('보관한 라운드 1개 · 마지막 백업 오늘');
  await expect(backupLine(page)).not.toHaveClass(/backup-old/);
});

test('after a backup the card stays away for the fourth kept round since it (v43)', async ({ page }) => {
  await open(page);
  await seedHistory(page, [1, 2, 3]);
  await markBackup(page, 0, 0);
  await keepOneHole(page);
  await expect(page.locator('#hist-sub')).toHaveText('보관한 라운드 4개');
  await expect(page.locator('#backup-card')).toBeHidden();
});

test('the fifth round kept since a backup brings the card back, saying why (v43)', async ({ page }) => {
  await open(page);
  await seedHistory(page, [1, 2, 3, 4]);
  await markBackup(page, 0, 0);
  await keepOneHole(page);
  await expect(page.locator('#hist-sub')).toHaveText('보관한 라운드 5개');
  await expect(page.locator('#backup-card')).toBeVisible();
  await expect(page.locator('#bk-text')).toContainText('마지막 백업 뒤 5라운드를 보관했어요.');
});

test('a backup thirty days old is marked in the menu and asked for after the next kept round (v43)', async ({ page }) => {
  await open(page);
  await seedHistory(page, [1, 2]);
  await markBackup(page, 30, 2);
  await menu(page);
  await expect(backupLine(page)).toHaveText('보관한 라운드 2개 · 마지막 백업 30일 전');
  await expect(backupLine(page)).toHaveClass(/backup-old/);
  // Marked by the dot alone: the line stays plain small text (a first draft's class picked up the stale-round box).
  const look = await backupLine(page).evaluate((el) => ({ bg: getComputedStyle(el).backgroundColor, pad: getComputedStyle(el).paddingLeft, dot: getComputedStyle(el, '::before').width }));
  expect(look).toEqual({ bg: 'rgba(0, 0, 0, 0)', pad: '0px', dot: '6px' });
  await closeMenu(page);
  await keepOneHole(page);
  await expect(page.locator('#backup-card')).toBeVisible();
});

test('the backup panel says what the file holds, and from the home screen whether storage is kept (v43)', async ({ page }) => {
  await open(page);
  await showBackup(page);
  await expect(page.locator('#backup-what')).toHaveText('백업 파일에는 코스·날짜·홀별 기록만 들어가요. 이름이나 연락처는 없어요.');
  // In a browser tab the storage line is not shown.
  await expect(page.locator('#backup-keep')).toBeHidden();
  for (const [kept, says] of [[true, '이 폰이 기록을 지우지 않도록 요청했어요.'], [false, '브라우저가 오래 쓰지 않은 기록을 정리할 수 있어요. 백업 파일을 저장해 두세요.']] as const) {
    await page.addInitScript((value) => {
      const real = window.matchMedia.bind(window);
      window.matchMedia = (q: string) => (q.includes('display-mode: standalone') ? ({ matches: true, media: q, addEventListener() {}, removeEventListener() {} } as unknown as MediaQueryList) : real(q));
      Object.defineProperty(navigator, 'storage', { configurable: true, value: { persist: async () => value, persisted: async () => value } });
    }, kept);
    await page.reload();
    await showBackup(page);
    await expect(page.locator('#backup-keep')).toHaveText(says);
  }
});

/*
 * v44 (the user's calls): 지난 라운드 넣기 enters a past round as strokes per hole: the course from the picker, a date
 * no later than today, then 18 cells filled with the par where only the holes off par are changed with chips. It is
 * kept as an entered round (strokes only), marked in the list; 백업과 복원 saves every kept round as one CSV.
 */
const qeCell = (page: Page, hole: number) => page.locator(`#quick .qe-cell[data-hole="${hole}"]`);
async function openQuickEntry(page: Page) {
  await showPast(page);
  await page.locator('#hist-add').click();
  await expect(page.locator('#picker-title')).toHaveText('지난 라운드 넣기');
  await expect(page.locator('#picker-title')).not.toHaveAttribute('lang', /./);
  await page.getByRole('button', { name: '다음' }).click();
  await expect(page.locator('#quick')).toBeVisible();
}

test('지난 라운드 넣기 keeps a past round from chips on the off-par holes, marked as entered (v44)', async ({ page }) => {
  await open(page);
  await openQuickEntry(page);
  // Every cell starts empty (v49: not taken for a par), so the total starts at 0; the date is today at most.
  await expect(page.locator('#quick .qe-cell')).toHaveCount(18);
  await expect(page.locator('#qe-total')).toHaveText('0타');
  const today = await page.evaluate(() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; });
  await expect(page.locator('#qe-date')).toHaveAttribute('max', today);
  await page.locator('#qe-date').fill('2026-11-01');
  // A bogey golfer: nine holes at +1, two at +2 — a tap on the cell, a tap on the chip, and (v50, B1: every hole takes
  // its putts next) 모름 for putts not kept.
  let taps = 1;
  for (const hole of [1, 2, 4, 5, 7, 9, 11, 13, 16]) {
    await qeCell(page, hole).click();
    await page.locator('#quick .qe-chip', { hasText: '+1' }).click();
    await qeChip(page, '모름').click();
    taps += 3;
  }
  for (const hole of [14, 18]) {
    await qeCell(page, hole).click();
    await page.locator('#quick .qe-chip', { hasText: '+2' }).click();
    await qeChip(page, '모름').click();
    taps += 3;
  }
  expect(taps).toBeLessThanOrEqual(34);
  await expect(qeProgress(page)).toHaveText('11/18');
  // v49: the seven cells not pressed are asked about once; as pars, the round is the same 85.
  await page.locator('#qe-save').click();
  await expect(page.locator('#qa-sub')).toHaveText('3·6·8·10·12·15·17번 홀을 파로 저장할까요, 비워 둘까요?');
  await page.locator('#qa-par').click();
  await expect(page.locator('#quick')).toBeHidden();
  const first = page.locator('#history-list li').first();
  await expect(first).toContainText('85타');
  await expect(first).toContainText('넣은 기록');
  // Never backed up: v43's rule asks for a backup after an entered round too.
  await expect(page.locator('#backup-card')).toBeVisible();
  // Opened, it says it knows strokes only.
  await first.locator('button').first().click();
  await expect(page.locator('.entered-note')).toHaveText('넣은 기록은 타수만 있어요. 퍼트·그린 적중·벌타는 세지 않아요.');
});

test('a cell picked again moves on to the next, 파 puts it back, and the screen fits 360px (v44)', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await open(page);
  await openQuickEntry(page);
  await qeCell(page, 1).click();
  await page.locator('#quick .qe-chip', { hasText: '+3' }).click();
  // v50 (B1): hole 1's putts come next, then hole 2.
  await expect(qeCell(page, 1)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#quick .qe-putts')).toBeVisible();
  await qeChip(page, '모름').click();
  await expect(qeCell(page, 2)).toHaveAttribute('aria-pressed', 'true');
  await qeCell(page, 1).click();
  await page.locator('#quick .qe-chip', { hasText: '파' }).click();
  // v49: the total counts the holes entered, hole 1 alone now, at its par.
  await expect(page.locator('#qe-total')).toHaveText('4타 (E)');
  expect(await sideScroll(page)).toBe(0);
});

test('a past round on a day and course already kept is flagged before it is saved (v44)', async ({ page }) => {
  await open(page);
  await seedHistory(page, [3]);
  await openQuickEntry(page);
  await page.locator('#qe-date').fill('2026-10-01');
  await expect(page.locator('#qe-dup')).toHaveText('이 날 같은 코스 기록이 이미 있어요. 그래도 저장할 수 있어요.');
  await page.locator('#qe-date').fill('2026-10-02');
  await expect(page.locator('#qe-dup')).toBeHidden();
});

test('백업과 복원 saves every kept round as one CSV (v44)', async ({ page }) => {
  await open(page);
  await seedHistory(page, [1, 2]);
  await showBackup(page);
  const download = page.waitForEvent('download');
  await page.locator('#backup-csv').click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/^fairway-note-rounds-\d{4}-\d{2}-\d{2}\.csv$/);
  const text = readFileSync((await file.path())!, 'utf8');
  expect(text.replace(/^﻿/, '').split('\r\n')[0]).toBe('날짜,코스,전반,후반,홀,파,타수,퍼트,OB,해저드,넣은 기록');
  expect(text.split('\r\n').filter(Boolean)).toHaveLength(1 + 36);
});

/* ---------- v45: 내 코스 — a course typed in by hand, kept with its pars, nine names and an optional HCP ---------- */

const MY_COURSES_KEY = 'fairway-note:courses:v1';
const MY_PARS = [4, 4, 3, 5, 4, 4, 3, 5, 4, 5, 4, 3, 4, 4, 5, 3, 4, 4];
const MY_HCP = [5, 1, 9, 3, 7, 2, 8, 4, 6, 6, 2, 8, 4, 1, 3, 9, 5, 7];

/** Plays 동네 골프장, typed in by hand, with MY_PARS (every hole in par) and opens its summary. */
async function finishTypedRound(page: Page, pars = MY_PARS) {
  if (await page.locator('#summary').isVisible()) {
    // A later round, started as a player would: the one on screen kept from its summary, then 새 라운드.
    await page.getByRole('button', { name: '지난 라운드에 보관' }).click();
    await expect(page.locator('#summary')).toBeHidden();
    await menu(page, '새 라운드');
    await page.locator('#new-round').click();
  } else {
    await page.goto('/');
  }
  await page.locator('#picker-list button', { hasText: '직접 입력' }).click();
  await page.getByRole('textbox', { name: '골프장 이름' }).fill('동네 골프장');
  await page.getByRole('button', { name: '이 코스로 시작' }).click();
  await expect(page.locator('#picker')).toBeHidden();
  await seed(page, Object.fromEntries(pars.map((par, i) => [i, { par, driver: 1, approach: par - 3, putts: 2 }])), 17);
  await showCard(page);
  await page.locator('#finish-round').click();
  const anyway = page.getByRole('button', { name: '그대로 마치기' });
  if (await anyway.isVisible()) await anyway.click();
  await expect(page.locator('#summary')).toBeVisible();
}

test('a course typed in by hand is kept as 내 코스 from its summary, and the next round there starts with its pars and HCP (v45)', async ({ page }) => {
  await finishTypedRound(page);
  await expect(page.locator('#sum-mine')).toBeVisible();
  await expect(page.locator('#sum-mine')).toContainText('이 골프장을 내 코스로 저장할까요?');
  // Readable on the summary's dark glass, and on its column: the same edges as the finding above it.
  for (const r of await contrastOf(page, ['#sum-mine-text', '#sum-mine-save'].map((sel) => ({ sel, min: 4.5, unders: ['--deep'] })))) {
    expect(r.ratio!, r.sel).toBeGreaterThanOrEqual(4.5);
  }
  const [card, insight] = [await rect(page, '#sum-mine'), await rect(page, '#sum-insight')];
  expectAligned(card.x, insight.x, 'the card’s left on the finding’s');
  expectAligned(card.x + card.width, insight.x + insight.width, 'the card’s right on the finding’s');
  await page.locator('#sum-mine-save').click();
  const sheet = page.locator('#mine-sheet');
  await expect(sheet).toBeVisible();
  await expect(page.locator('#mine-front')).toHaveValue('전반');
  await expect(page.locator('#mine-back')).toHaveValue('후반');
  await page.locator('#mine-front').fill('OUT');
  await page.locator('#mine-back').fill('IN');
  await sheet.getByText('HCP(선택)').click();
  for (const [i, n] of MY_HCP.entries()) await sheet.locator(`.mine-hcp input[data-hole="${i + 1}"]`).fill(String(n));
  await page.locator('#mine-save').click();
  await expect(sheet).toBeHidden();
  await expect(page.locator('#sum-mine')).toContainText('내 코스에 저장했어요');
  await expect(page.locator('#announce')).toHaveText('내 코스에 저장했어요');
  const kept = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), MY_COURSES_KEY);
  expect(kept).toHaveLength(1);
  expect(kept[0]).toMatchObject({ name: '동네 골프장', front: 'OUT', back: 'IN', par: MY_PARS, hcp: MY_HCP });
  // The next round: 내 코스 is at the top of the picker, and picking it fills the pars and the handicap.
  await page.getByRole('button', { name: '지난 라운드에 보관' }).click();
  await menu(page, '새 라운드');
  await page.locator('#new-round').click();
  const first = page.locator('#picker-list li').first();
  await expect(first).toContainText('내 코스');
  // The name typed last time is now that course: chosen already, and shown under its heading without scrolling.
  const row = page.locator('#picker-list button.mine', { hasText: '동네 골프장' });
  await expect(row).toHaveAttribute('aria-pressed', 'true');
  await expect(first).toBeInViewport();
  await expect(row).toBeInViewport();
  await expect(page.locator('#picker-list button.custom')).toHaveAttribute('aria-pressed', 'false');
  await page.getByRole('button', { name: '이 코스로 시작' }).click();
  await expect(page.locator('#picker')).toBeHidden();
  await expect(page.locator('#course-name')).toHaveText('동네 골프장 OUT·IN');
  expect((await page.locator('#scorecard .ct-col .c-par').allTextContents()).map(Number)).toEqual(MY_PARS);
  await expect(page.locator('#hole-hdcp')).toHaveText('HDCP 5');
});

test('a handicap list that does not fit is not saved, and the card does not come back for the same pars (v45)', async ({ page }) => {
  await finishTypedRound(page);
  await page.locator('#sum-mine-save').click();
  const sheet = page.locator('#mine-sheet');
  await sheet.getByText('HCP(선택)').click();
  await sheet.locator('.mine-hcp input[data-hole="1"]').fill('1');
  await sheet.locator('.mine-hcp input[data-hole="2"]').fill('1');
  await page.locator('#mine-save').click();
  await expect(page.locator('#mine-error')).toHaveText('HCP는 9홀마다 1–9, 또는 18홀에 1–18이 한 번씩 들어가야 해요. 비워 두어도 돼요.');
  const [said] = await contrastOf(page, [{ sel: '#mine-error', min: 4.5, unders: ['--deep'] }]);
  expect(said.ratio!, 'the HCP line on the dark sheet').toBeGreaterThanOrEqual(4.5);
  await expect(sheet).toBeVisible();
  for (let i = 1; i <= 18; i++) await sheet.locator(`.mine-hcp input[data-hole="${i}"]`).fill('');
  await page.locator('#mine-save').click();
  await expect(sheet).toBeHidden();
  expect(await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!)[0].hcp, MY_COURSES_KEY)).toBeUndefined();
  // The same course with the same pars: nothing to offer. With a par changed: offered as an update.
  await finishTypedRound(page);
  await expect(page.locator('#sum-mine')).toBeHidden();
  await finishTypedRound(page, MY_PARS.map((p, i) => (i === 0 ? 5 : p)));
  await expect(page.locator('#sum-mine')).toContainText('내 코스의 파를 이 라운드대로 바꿀까요?');
  await page.locator('#sum-mine-save').click();
  await expect(page.locator('#sum-mine')).toContainText('내 코스에 저장했어요');
  expect(await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!)[0].par[0], MY_COURSES_KEY)).toBe(5);
});

test('내 코스 fills 지난 라운드 넣기, is deleted from the course picker, and travels in the backup file (v45)', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(([k, pars]) => localStorage.setItem(k, JSON.stringify([{ id: 'my-a', name: '동네 골프장', front: '전반', back: '후반', par: pars }])), [MY_COURSES_KEY, MY_PARS] as const);
  await page.reload();
  await page.getByRole('button', { name: '이 코스로 시작' }).click();
  await showPast(page);
  await page.locator('#hist-add').click();
  await page.locator('#picker-list button.mine', { hasText: '동네 골프장' }).click();
  await page.getByRole('button', { name: '다음' }).click();
  // v49: each cell, empty until a chip, says its par ("파 4") on its small line.
  await expect(page.locator('#qe-total')).toHaveText('0타');
  expect(await page.locator('#quick .qe-cell').evaluateAll((cells) => cells.map((c) => Number(c.querySelector('.qe-d')!.textContent!.replace('파 ', ''))))).toEqual(MY_PARS);
  await page.locator('#qe-cancel').click();
  // The backup file carries it.
  await showBackup(page);
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: '백업 파일 저장' }).click()]);
  const saved = (await download.path())!;
  const file = JSON.parse(readFileSync(saved, 'utf8'));
  expect(file.courses).toEqual([{ id: 'my-a', name: '동네 골프장', front: '전반', back: '후반', par: MY_PARS }]);
  await closeMenu(page);
  // Chosen in the picker, its nines and par below the list, and 지우기 where 전·후반 바꾸기 sits for a bundled course.
  await menu(page, '새 라운드');
  await page.locator('#new-round').click();
  await page.locator('#picker-list button.mine', { hasText: '동네 골프장' }).click();
  await expect(page.locator('#picker-chosen')).toContainText('전반 전반, 후반 후반');
  await expect(page.locator('#picker-chosen')).toContainText('내 코스, Par 72');
  const del = page.locator('#picker-mine-delete');
  await expect(del).toHaveAccessibleName('동네 골프장 내 코스에서 지우기');
  const [delBox, start] = [await rect(page, '#picker-mine-delete'), await rect(page, '#picker-start')];
  expectAligned(delBox.x + delBox.width, start.x + start.width, '지우기 on the panel’s right edge, as 시작');
  expect(delBox.height).toBeGreaterThanOrEqual(44);
  const [readable] = await contrastOf(page, [{ sel: '#picker-mine-delete', min: 4.5, unders: ROUGH }]);
  expect(readable.ratio!, '지우기 on the picker').toBeGreaterThanOrEqual(4.5);
  // Deleted after a yes: off the list, the name left as a course typed in by hand; past rounds are not touched.
  const asked = accept(page);
  await del.click();
  expect(await asked).toContain('동네 골프장');
  await expect(page.locator('#picker-list button.mine')).toHaveCount(0);
  await expect(page.locator('#picker-list .course-group')).toHaveCount(0);
  await expect(page.locator('#picker-name')).toHaveValue('동네 골프장');
  expect(await page.evaluate((k) => localStorage.getItem(k), MY_COURSES_KEY)).toBeNull();
  await page.locator('#picker-cancel').click();
  await expect(page.locator('#picker')).toBeHidden();
  // The saved backup brings it back to the picker; a second import adds nothing.
  await showBackup(page);
  await page.locator('#backup-file').setInputFiles(saved);
  await expect(page.locator('#backup-status')).toHaveText('가져온 지난 라운드는 없어요. 내 코스 1개를 가져왔어요.');
  await page.locator('#backup-file').setInputFiles(saved);
  await expect(page.locator('#backup-status')).toHaveText('가져온 지난 라운드는 없어요.');
  expect(await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).length, MY_COURSES_KEY)).toBe(1);
  await closeMenu(page);
  await menu(page, '새 라운드');
  await page.locator('#new-round').click();
  await expect(page.locator('#picker-list button.mine', { hasText: '동네 골프장' })).toHaveCount(1);
});

test('the 내 코스 sheet fits 360px with its HCP open, and the picker row keeps to the screen (v45)', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await finishTypedRound(page);
  // Last in the summary, the card keeps the blocks' 8px from the buttons when scrolled to the end, not flush with them.
  await page.locator('#summary .sum-body').evaluate((el) => el.scrollTo(0, el.scrollHeight));
  await settled(page);
  const [card, bar] = [await rect(page, '#sum-mine'), await rect(page, '#sum-actions')];
  expect(bar.y - (card.y + card.height), 'the card above the buttons').toBeGreaterThanOrEqual(7);
  await page.locator('#sum-mine-save').click();
  await page.locator('#mine-sheet').getByText('HCP(선택)').click();
  for (const box of [page.locator('#mine-sheet'), page.locator('html')]) {
    expect(await box.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
  }
  const save = await page.locator('#mine-save').boundingBox();
  expect(save!.height).toBeGreaterThanOrEqual(44);
  // One column: the title, the labels, the HCP toggle and the grid from one left edge; the fields, the grid and 저장 to one right.
  const lefts = await Promise.all(['#mine-title', '.mine-nine span', 'details.mine-hcp > summary', '.mine-hcp .qe-grid'].map((s) => rect(page, s)));
  for (const b of lefts.slice(1)) expectAligned(b.x, lefts[0].x, 'the sheet’s left edge');
  const rights = await Promise.all(['#mine-front', '#mine-back', '.mine-hcp .qe-grid', '#mine-save'].map((s) => rect(page, s)));
  for (const b of rights.slice(1)) expectAligned(b.x + b.width, rights[0].x + rights[0].width, 'the sheet’s right edge');
  // Kept, its row at the top of the picker stays inside the list at 360px, as the bundled rows do.
  await page.locator('#mine-save').click();
  await expect(page.locator('#mine-sheet')).toBeHidden();
  await page.getByRole('button', { name: '지난 라운드에 보관' }).click();
  await menu(page, '새 라운드');
  await page.locator('#new-round').click();
  const row = page.locator('#picker-list button.mine', { hasText: '동네 골프장' });
  await expect(row).toBeVisible();
  const list = page.locator('#picker-list');
  expect(await list.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
  const [rowBox, listBox] = [await row.boundingBox(), await list.boundingBox()];
  expect(rowBox!.x).toBeGreaterThanOrEqual(listBox!.x);
  expect(rowBox!.x + rowBox!.width).toBeLessThanOrEqual(listBox!.x + listBox!.width + 0.5);
  expect(rowBox!.height).toBeGreaterThanOrEqual(44);
  // The 내 코스 heading starts on the rows' text, and reads on the list.
  const textLeft = (sel: string) => page.locator(sel).first().evaluate((el) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    return range.getBoundingClientRect().left;
  });
  expectAligned(await textLeft('#picker-list .course-group'), await textLeft('#picker-list button.mine b'), 'the heading on the rows’ text');
  const [heading] = await contrastOf(page, [{ sel: '#picker-list .course-group', min: 4.5, unders: ROUGH }]);
  expect(heading.ratio!, 'the 내 코스 heading').toBeGreaterThanOrEqual(4.5);
});

/* ---------- v46: crisp lines and edges (the user: "조금 더 선이 깔끔하게 떨어지고 edge 가 있었으면 … 약간 유아틱") ---------- */

/**
 * Every visible element that paints a shape (a fill, a border, an outline or a shadow) fully rounded but not as wide as
 * it is tall: a pill, which v46 retired for the 12px control. A transparent box draws no corner, so it is not one.
 */
const pills = (page: Page) => page.evaluate(() => {
  const name = (el: Element) => (el.id ? `#${el.id}` : `${el.tagName.toLowerCase()}.${[...el.classList].join('.')}`);
  const paints = (s: CSSStyleDeclaration) => s.backgroundColor !== 'rgba(0, 0, 0, 0)' || s.backgroundImage !== 'none'
    || parseFloat(s.borderTopWidth) > 0 || (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== 'none';
  const out: string[] = [];
  for (const el of document.querySelectorAll('body *')) {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const s = getComputedStyle(el);
    if ((s.borderTopLeftRadius === '999px' || s.borderTopLeftRadius === '50%') && paints(s) && Math.abs(r.width - r.height) > 1) {
      out.push(`${name(el)} ${Math.round(r.width)}×${Math.round(r.height)}`);
    }
  }
  return out;
});

test('nothing is a pill any more: controls 12px and keys 6px (v56), windows and the island 8px, cards 16px, and only what is as wide as tall rounds fully (v46)', async ({ page }) => {
  const corner = (sel: string) => page.locator(sel).first().evaluate((el) => getComputedStyle(el).borderTopLeftRadius);
  await page.goto('/');
  await expect(page.locator('#picker')).toBeVisible();
  await settled(page);
  expect(await pills(page), '코스 선택').toEqual([]);
  expect(await corner('.picker-foot'), 'the picker card').toBe('16px');
  expect(await corner('#picker-start'), '이 코스로 시작, a key since v56').toBe('6px');
  await page.getByRole('button', { name: '이 코스로 시작' }).click();
  await expect(page.locator('#picker')).toBeHidden();
  await settled(page);
  expect(await pills(page), '기록').toEqual([]);
  // v56 (the user's pick of 시안 C): the island and the hole switcher's window at the tile's 8px, the score a window too.
  expect(await corner('.tabbar'), 'the island').toBe('8px');
  expect(await corner('.nav-pill'), 'the hole switcher').toBe('8px');
  expect(await corner('.sheet'), 'the card').toBe('16px');
  // Round on purpose: the hole ring (and the score badge until v55; a window since v56).
  expect(await corner('#hole-btn'), 'the hole ring').toBe('999px');
  expect(await corner('.badge'), 'the score').toBe('8px');
  await page.getByRole('button', { name: '상세', exact: true }).click();
  await settled(page);
  expect(await pills(page), '기록 상세').toEqual([]);
  await page.getByRole('button', { name: '기본', exact: true }).click();
  await showCard(page);
  await settled(page);
  expect(await pills(page), '스코어카드').toEqual([]);
  await menu(page);
  await settled(page);
  expect(await pills(page), '메뉴').toEqual([]);
  await closeMenu(page);
  // The summary's main action is wide: a 12px control beside the round icon buttons (the screen check found it a pill).
  await seed(page, Object.fromEntries(Array.from({ length: 18 }, (_, i) => [i, { driver: 1, approach: 1, putts: 2 }])), 17);
  await showCard(page);
  await page.locator('#finish-round').click();
  await expect(page.locator('#summary')).toBeVisible();
  await settled(page);
  expect(await pills(page), '라운드 요약').toEqual([]);
  expect(await corner('#sum-archive'), '지난 라운드에 보관, a key since v56').toBe('6px');
  // v49: a round button is its circle and its word under it; the circle, as wide as tall, rounds fully, the button
  // around both is a control.
  expect(await corner('#sum-share .ra-ico'), 'the round icon buttons').toBe('999px');
  expect(await corner('#sum-share'), 'the round button around its circle and word').toBe('12px');
  await page.getByRole('button', { name: '지난 라운드에 보관' }).click();
  await expect(page.locator('#summary')).toBeHidden();
  await pastItems(page).first().click();
  await expect(page.locator('#past')).toBeVisible();
  await settled(page);
  expect(await pills(page), '지난 라운드').toEqual([]);
});

/*
 * v47, the user's three fixes ("3가지 먼저 수정"): an entered round shows and sends only what was entered; the quick
 * entry's chips reach an eagle and a double par (양파); KakaoTalk's in-app browser keeps its own records, so a visit
 * there says once how to open the app in the phone's own browser.
 */
const qeChip = (page: Page, label: string) => page.locator('#quick').getByRole('button', { name: label, exact: true });

test('지난 라운드 넣기 takes an eagle and a double par, and the round adds up in the list, its view and the share (v47)', async ({ page }) => {
  await useShare(page, 'files');
  await open(page);
  await openQuickEntry(page);
  // Everis 새별·레이크: hole 1 is a par 4, hole 3 a par 5.
  await qeCell(page, 3).click();
  await qeChip(page, '−2').click();
  await qeCell(page, 1).click();
  await qeChip(page, '+4').click();
  await expect(qeCell(page, 3)).toHaveAttribute('aria-label', '3번 홀 파 5, 3타');
  await expect(qeCell(page, 1)).toHaveAttribute('aria-label', '1번 홀 파 4, 8타');
  // v49: the total counts the two holes entered; the sixteen not pressed are kept as pars, asked once.
  await expect(page.locator('#qe-total')).toHaveText('11타 (+2)');
  await page.locator('#qe-save').click();
  await page.locator('#qa-par').click();
  const first = page.locator('#history-list li').first();
  await expect(first).toContainText('74타');
  await first.locator('button').first().click();
  const past = page.locator('#past');
  await expect(past).toBeVisible();
  await expect(past.locator('.tot-n')).toHaveText('74타');
  // Putts read "–" in every finished column and in the sums, the spoken lines leave putts out, the total line is not
  // repeated, and the analysis shows what strokes tell under the plain note.
  await expect(past.locator('.ct-col .c-putt')).toHaveText(Array<string>(18).fill('–'));
  await expect(past.locator('.ct-sum .c-putt')).toHaveText(['–', '–']);
  expect((await past.locator('.nine-tbl .sr-only').allTextContents()).join(' ')).not.toContain('퍼트');
  await expect(past.locator('.tot')).toHaveCount(1);
  await expect(past.locator('.entered-note')).toBeVisible();
  await expect(past.getByRole('heading', { name: '스코어 분포' })).toBeVisible();
  await expect(past.locator('.best-worst')).toContainText('가장 잘한 홀 3번 (-2)');
  await past.locator('#past-share').click();
  await expect.poll(async () => (await sharedData(page)).length).toBe(1);
  const text = (await sharedData(page))[0].text ?? '';
  expect(text).toContain('총 74타 (+2) · 18/18홀');
  expect(text).toContain('1번 Par4: 8타 (+4)');
  expect(text).toContain('3번 Par5: 3타 (-2)');
  for (const never of ['퍼트 0', '퍼0', '평균 퍼트', '그린 적중', '가장 많이 잃은']) expect(text, never).not.toContain(never);
});

test('the quick entry\'s chips run from −2 to +7 in two rows that fit 360px under the thumb (v47)', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await open(page);
  await openQuickEntry(page);
  await atRest(page);
  const chips = page.locator('#quick .qe-chip');
  // v49: 모름 after them, two columns wide, still in the two rows at 360px.
  await expect(chips).toHaveText(['−2', '−1', '파', '+1', '+2', '+3', '+4', '+5', '+6', '+7', '– 모름']);
  expect(await sideScroll(page)).toBe(0);
  const boxes = await chips.evaluateAll((list) => list.map((el) => { const b = el.getBoundingClientRect(); return { top: b.top, bottom: b.bottom, left: b.left, right: b.right, width: b.width, height: b.height }; }));
  expect(new Set(boxes.map((b) => Math.round(b.top))).size, 'two rows').toBe(2);
  for (const b of boxes) {
    expect(b.width).toBeGreaterThanOrEqual(48);
    expect(b.height).toBeGreaterThanOrEqual(48);
    expect(b.left).toBeGreaterThanOrEqual(0);
    expect(b.right).toBeLessThanOrEqual(360);
    // The lower half of the screen, where a thumb reaches, and all of it on screen.
    expect(b.top).toBeGreaterThanOrEqual(740 / 2);
    expect(b.bottom).toBeLessThanOrEqual(740);
  }
  // A double par on a par 3 and the top chip: 6 and 10 strokes, the total moving with them.
  await qeCell(page, 4).click();
  await qeChip(page, '+3').click();
  await qeCell(page, 7).click();
  await qeChip(page, '+7').click();
  await expect(qeCell(page, 4)).toHaveAttribute('aria-label', '4번 홀 파 3, 6타');
  await expect(qeCell(page, 7)).toHaveAttribute('aria-label', '7번 홀 파 3, 10타');
  // v49: the total counts the two holes entered.
  await expect(page.locator('#qe-total')).toHaveText('16타 (+10)');
});

const KAKAO_ANDROID = 'Mozilla/5.0 (Linux; Android 14; SM-S918N Build/UP1A.231005.007; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/124.0.6367.82 Mobile Safari/537.36;KAKAOTALK 2410590';
const KAKAO_IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 KAKAOTALK 10.8.5';
const CHROME_ANDROID = 'Mozilla/5.0 (Linux; Android 14; SM-S918N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.6367.82 Mobile Safari/537.36';
const IOS_WEB_VIEW = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148';
const ANDROID_WEB_VIEW = 'Mozilla/5.0 (Linux; Android 14; SM-S918N Build/UP1A.231005.007; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/124.0.6367.82 Mobile Safari/537.36';
/** v55: the other apps whose links open in their own browser, by the mark each adds (tests/in-app.test.ts has both phones'). */
const IN_APPS = [
  ['네이버', `${IOS_WEB_VIEW} NAVER(inapp; search; 2000; 12.10.1)`],
  ['밴드', `${ANDROID_WEB_VIEW} BAND/14.3.1 (Android)`],
  ['인스타그램', `${IOS_WEB_VIEW} Instagram 337.0.3.23.54 (iPhone15,2; iOS 17_5; ko_KR; ko; scale=3.00; 1179x2556; 614088254)`],
  ['페이스북', `${ANDROID_WEB_VIEW} [FB_IAB/FB4A;FBAV/470.0.0.43.108;]`],
  ['라인', `${IOS_WEB_VIEW} Safari Line/14.8.0`],
  ['다음', `${ANDROID_WEB_VIEW} DaumApps/8.9.0 DaumDevice/mobile`],
] as const;
const NAVER_IPHONE = IN_APPS[0][1];

for (const [phone, ua, shown, other] of [['Android', KAKAO_ANDROID, '#ia-kakao-android', '#ia-kakao-ios'], ['iPhone', KAKAO_IPHONE, '#ia-kakao-ios', '#ia-kakao-android']] as const) {
  test.describe(`in KakaoTalk's in-app browser on ${phone} (v47)`, () => {
    test.use({ userAgent: ua });

    test('says once that records kept here stay here, and how to open the app in the phone\'s browser', async ({ page }) => {
      const requests = outgoing(page);
      await page.goto('/');
      const note = page.locator('#in-app');
      await expect(note).toBeVisible();
      await expect(page.locator('#ia-title')).toHaveText('카카오톡 안에서 열었어요');
      await expect(page.locator('#ia-why')).toContainText('보이지 않을 수 있어요');
      await expect(page.locator(shown)).toBeVisible();
      await expect(page.locator(other)).toBeHidden();
      // v55: KakaoTalk's own menu, not the other apps' general steps.
      await expect(page.locator('#ia-other')).toBeHidden();
      await page.getByRole('button', { name: '알겠어요' }).click();
      await expect(note).toBeHidden();
      // The course picker under it is there to use.
      await page.getByRole('button', { name: '이 코스로 시작' }).click();
      await expect(page.locator('#picker')).toBeHidden();
      // Once put away, it does not come back: the round started above opens on 기록, with no notice over it.
      await page.reload();
      await expect(page.locator('#entry')).toBeVisible();
      await expect(note).toBeHidden();
      expect(requests).toEqual([]);
    });
  });
}

test.describe("in KakaoTalk's in-app browser on Android, the ⋮ of 더보기 (v55)", () => {
  test.use({ userAgent: KAKAO_ANDROID });
  test('sits in the sentence, centred on the words beside it, on 360, 375 and 390 phones, in 큰 글씨 and not', async ({ page }) => {
    await page.goto('/');
    for (const big of [false, true]) {
      if (big) await bigText(page);
      await expect(page.locator('#in-app')).toBeVisible();
      for (const width of [360, 375, 390]) {
        await page.setViewportSize({ width, height: 740 });
        await settled(page);
        const where = `${width}${big ? ' 큰 글씨' : ''}`;
        const kebab = await page.locator('#ia-kakao-android').evaluate((p) => {
          const icon = p.querySelector('svg[data-icon="dots"]')!.getBoundingClientRect();
          const words = p.querySelector('b')!.getBoundingClientRect();
          return { off: (icon.top + icon.bottom) / 2 - (words.top + words.bottom) / 2, height: icon.height, line: words.height };
        });
        expect(Math.abs(kebab.off), `${where}: on the line of 더보기`).toBeLessThanOrEqual(1);
        expect(kebab.height, `${where}: no taller than the words`).toBeLessThanOrEqual(kebab.line);
      }
    }
  });
});

test.describe("in NAVER's in-app browser, the ⋮ and ⋯ of its menu (v55)", () => {
  test.use({ userAgent: NAVER_IPHONE });
  test('sit in the sentence on the line of 메뉴, named once for the screen reader, on 360, 375 and 390 phones, in 큰 글씨 and not', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#ia-other').getByRole('img', { name: '점 세 개' })).toHaveCount(1);
    for (const big of [false, true]) {
      if (big) await bigText(page);
      await expect(page.locator('#in-app')).toBeVisible();
      for (const width of [360, 375, 390]) {
        await page.setViewportSize({ width, height: 740 });
        await settled(page);
        const where = `${width}${big ? ' 큰 글씨' : ''}`;
        const icons = await page.locator('#ia-other').evaluate((p) => {
          const walk = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
          let text: Node | null = walk.nextNode();
          while (text && !text.textContent!.includes('메뉴')) text = walk.nextNode();
          if (!text) throw new Error('no 메뉴 in the steps');
          const range = document.createRange();
          const at = text.textContent!.indexOf('메뉴');
          range.setStart(text, at);
          range.setEnd(text, at + 2);
          const words = range.getBoundingClientRect();
          return [...p.querySelectorAll('svg[data-icon="dots"]')].map((svg) => {
            const icon = svg.getBoundingClientRect();
            return { off: (icon.top + icon.bottom) / 2 - (words.top + words.bottom) / 2, width: icon.width, height: icon.height, line: words.height };
          });
        });
        expect(icons, where).toHaveLength(2);
        for (const [k, icon] of icons.entries()) {
          expect(Math.abs(icon.off), `${where}: icon ${k + 1} on the line of 메뉴`).toBeLessThanOrEqual(1);
          expect(icon.height, `${where}: icon ${k + 1} no taller than the words`).toBeLessThanOrEqual(icon.line);
        }
      }
    }
  });
});

/**
 * v55: six more apps open links in a browser of their own, which keeps its own records and cannot add the page to the
 * home screen. The same notice, once, named for the app, with the general steps (each app names its menu item its own
 * way), and no line about the home screen after it.
 */
for (const [name, ua] of IN_APPS) {
  test.describe(`in ${name}'s in-app browser (v55)`, () => {
    test.use({ userAgent: ua });
    test('says once, by the app\'s name, that records kept here stay here, and the general way to the phone\'s browser', async ({ page }) => {
      const requests = outgoing(page);
      await page.goto('/');
      const note = page.locator('#in-app');
      await expect(note).toBeVisible();
      await expect(page.locator('#ia-title')).toHaveText(`${name} 앱 안에서 열었어요`);
      await expect(page.locator('#ia-why')).toContainText('보이지 않을 수 있어요');
      await expect(page.locator('#ia-other')).toBeVisible();
      await expect(page.locator('#ia-kakao-android')).toBeHidden();
      await expect(page.locator('#ia-kakao-ios')).toBeHidden();
      // Opening it writes nothing.
      expect(await page.evaluate(() => localStorage.length)).toBe(0);
      await page.getByRole('button', { name: '알겠어요' }).click();
      await expect(note).toBeHidden();
      // No line about the home screen: a browser inside an app cannot add the page there, and the notice said where to go.
      await expect(page.locator('#picker')).toBeVisible();
      await expect(page.locator('#pk-home')).toBeHidden();
      // Put away for good, in the prefs key under its v47 name.
      await expect.poll(() => page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? '{}').kakao, PREFS_KEY)).toBe(true);
      await page.reload();
      await expect(page.locator('#picker')).toBeVisible();
      await expect(note).toBeHidden();
      expect(requests).toEqual([]);
    });
  });
}

test.describe('주소 복사 in an in-app browser (v55)', () => {
  test.use({ userAgent: NAVER_IPHONE });

  test("puts the page's address, without its fragment, on the clipboard and says where to paste it", async ({ page, context, browserName }) => {
    await useClipboard(page, context, browserName);
    const requests = outgoing(page);
    await page.goto('/#top');
    const address = page.url().replace(/#.*$/, '');
    await expect(page.locator('#ia-copy-how')).toHaveText('메뉴에 없으면 주소 복사를 누르고 Chrome·Safari의 주소 칸에 붙여 넣으세요.');
    await page.getByRole('button', { name: '주소 복사' }).click();
    await expect(page.locator('#ia-status')).toHaveText('주소를 복사했어요. Chrome·Safari의 주소 칸에 붙여 넣으세요.');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(address);
    await expect(page.locator('#ia-url')).toBeHidden();
    // The notice stays until it is put away, and copying writes nothing to storage.
    await expect(page.locator('#in-app')).toBeVisible();
    expect(await page.evaluate(() => localStorage.length)).toBe(0);
    expect(requests).toEqual([]);
  });

  for (const [how, refuse] of [['refuses', true], ['has none', false]] as const) {
    test(`shows the address chosen to copy by hand where the clipboard ${how}`, async ({ page }) => {
      await page.addInitScript((r) => {
        const clipboard = r ? { writeText: () => Promise.reject(new DOMException('denied', 'NotAllowedError')) } : undefined;
        Object.defineProperty(navigator, 'clipboard', { configurable: true, value: clipboard });
      }, refuse);
      await page.goto('/');
      const address = page.url().replace(/#.*$/, '');
      await expect(page.locator('#ia-url')).toBeHidden();
      await page.getByRole('button', { name: '주소 복사' }).click();
      await expect(page.locator('#ia-status')).toHaveText('복사하지 못했어요. 아래 주소를 길게 눌러 복사하세요.');
      await expect(page.locator('#ia-url')).toHaveText(address);
      expect(await page.evaluate(() => window.getSelection()!.toString())).toBe(address);
    });
  }

  test('is whole with the address shown, on 360, 375 and 390 phones, zoomed to 200%, in 큰 글씨 and not', async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined }));
    await page.goto('/');
    for (const big of [false, true]) {
      if (big) await bigText(page);
      await page.getByRole('button', { name: '주소 복사' }).click();
      await expect(page.locator('#ia-url')).toBeVisible();
      for (const [width, height] of [[360, 740], [375, 667], [390, 844], [195, 422]] as const) {
        await page.setViewportSize({ width, height });
        await settled(page);
        const where = `${width}×${height}${big ? ' 큰 글씨' : ''}`;
        expect(await layoutFaults(page, '#in-app'), where).toEqual([]);
        expect(await sideScroll(page), where).toBe(0);
        // The two buttons are a thumb's size, scrolled to in the sheet where it is taller than the screen.
        for (const sel of ['#ia-copy', '#ia-ok']) {
          await page.locator(sel).scrollIntoViewIfNeeded();
          const area = await pressArea(page, sel);
          expect(Math.min(area.width, area.height), `${where}: ${sel}`).toBeGreaterThanOrEqual(width < 300 ? 24 : 44);
        }
      }
    }
  });
});

test.describe('in Chrome on Android (v47)', () => {
  test.use({ userAgent: CHROME_ANDROID });
  test('says nothing about an in-app browser', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#picker')).toBeVisible();
    await expect(page.locator('#in-app')).toBeHidden();
  });
});

test('says nothing about an in-app browser in this browser either (v47)', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#picker')).toBeVisible();
  await expect(page.locator('#in-app')).toBeHidden();
});

/* ---------- v52: the first visit's line about the home screen ---------- */

const SAFARI_IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';

/**
 * v52 (the user's call): a new player hears about the home screen before the first round, on the first visit's course
 * picker: one line above the list, its steps in a sheet, put away for good with 알겠어요 (the prefs key's `home`, which
 * 지난 라운드's card shares). An iPhone's home-screen app keeps its own records apart from Safari, so the line comes
 * before anything is recorded. Not in KakaoTalk's browser (its notice says where to go) nor in the app opened from the
 * home screen.
 */
test.describe('the first visit suggests the home screen above the course list (v52)', () => {
  test('one line, its steps in a sheet, kept by Escape and put away for good by 알겠어요, for 지난 라운드 too', async ({ page }) => {
    const requests = outgoing(page);
    await page.goto('/');
    const row = page.locator('#pk-home');
    await expect(row).toBeVisible();
    await expect(row).toHaveAccessibleName('홈 화면에 추가하면 기록이 더 오래 남아요 방법 보기');
    await expect(row).toHaveAttribute('aria-haspopup', 'dialog');
    const sheet = page.locator('#home-steps');
    await row.click();
    await expect(sheet).toBeVisible();
    await expect(page.locator('#hs-title')).toHaveText('홈 화면에 추가해 두세요');
    await expect(page.locator('#hs-why')).toHaveText('브라우저는 오래 열지 않은 사이트의 기록을 지울 수 있어요(iPhone Safari는 7일). 홈 화면에서 열면 기록이 더 오래 남아요.');
    // A computer's browser is neither phone: both phones' steps, and the iPhone's note.
    await expect(page.locator('#hs-ios')).toHaveText('iPhoneSafari 아래의 공유 버튼을 누르고 홈 화면에 추가를 고르세요.');
    await expect(page.locator('#hs-android')).toHaveText('AndroidChrome의 메뉴에서 홈 화면에 추가를 고르세요.');
    await expect(page.locator('#hs-android svg[data-icon="dots"]')).toHaveCount(1);
    await expect(page.locator('#hs-then')).toHaveText('iPhone의 홈 화면 앱은 Safari와 기록을 따로 둬요. 기록하기 전에 추가하고, 홈 화면에서 열어 시작하세요.');
    // The sheet, named: it comes before the picker in the page, so the last open modal would be the picker under it.
    expect(await layoutFaults(page, '#home-steps')).toEqual([]);
    // Escape leaves the line where it was, with its focus back.
    await page.keyboard.press('Escape');
    await expect(sheet).toBeHidden();
    await expect(row).toBeVisible();
    await expect(row).toBeFocused();
    // 알겠어요 puts it away for good, in the prefs key; the picker keeps the focus.
    await row.click();
    await page.locator('#hs-ok').click();
    await expect(sheet).toBeHidden();
    await expect(row).toBeHidden();
    await expect(page.locator('#picker')).toBeFocused();
    expect(JSON.parse((await page.evaluate((key) => localStorage.getItem(key), PREFS_KEY))!).home).toBe(true);
    await page.reload();
    await expect(page.locator('#picker')).toBeVisible();
    await expect(row).toBeHidden();
    // 지난 라운드's card shares it: after a kept round, the backup card as before, and then no home card.
    await page.getByRole('button', { name: '이 코스로 시작' }).click();
    await seed(page, { 0: { driver: 1, approach: 1, putts: 2 } }, 1);
    await showCard(page);
    await page.locator('#finish-round').click();
    await page.getByRole('button', { name: '그대로 마치기' }).click();
    await page.getByRole('button', { name: '지난 라운드에 보관' }).click();
    await expect(page.locator('#backup-card')).toBeVisible();
    await expect(page.locator('#home-card')).toBeHidden();
    await page.getByRole('button', { name: '나중에' }).click();
    await expect(page.locator('#backup-card')).toBeHidden();
    await expect(page.locator('#home-card')).toBeHidden();
    expect(requests).toEqual([]);
  });

  test('is not there while the first screen says the saved records cannot be read, and comes once that is put away', async ({ page }) => {
    await page.goto('/');
    await page.evaluate((key) => localStorage.setItem(key, '{broken'), STORAGE_KEY);
    await page.reload();
    await expect(page.locator('#picker-missing')).toBeVisible();
    await expect(page.locator('#pk-home')).toBeHidden();
    await page.locator('#pm-close').click();
    await expect(page.locator('#pk-home')).toBeVisible();
  });

  test('is not in the app opened from the home screen', async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true, configurable: true }));
    await page.goto('/');
    await expect(page.locator('#picker')).toBeVisible();
    await expect(page.locator('#pk-home')).toBeHidden();
  });

  for (const [phone, ua, shown, other, note] of [['iPhone', SAFARI_IPHONE, '#hs-ios', '#hs-android', true], ['Android', CHROME_ANDROID, '#hs-android', '#hs-ios', false]] as const) {
    test.describe(`in the phone's own browser on ${phone}`, () => {
      test.use({ userAgent: ua });
      test(`shows the ${phone}'s steps alone${note ? ', and the note that its home-screen app keeps its own records' : ''}`, async ({ page }) => {
        await page.goto('/');
        await page.locator('#pk-home').click();
        await expect(page.locator(shown)).toBeVisible();
        await expect(page.locator(other)).toBeHidden();
        await expect(page.locator('#hs-then')).toBeVisible({ visible: note });
      });
    });
  }

  // v55: in the other apps' in-app browsers too.
  for (const [where, ua] of [["KakaoTalk's", KAKAO_IPHONE], ["NAVER's", NAVER_IPHONE]] as const) {
    test.describe(`in ${where} in-app browser`, () => {
      test.use({ userAgent: ua });
      test('is not there: the in-app browser\'s own notice says to open the phone\'s browser and add it there', async ({ page }) => {
        await page.goto('/');
        await expect(page.locator('#in-app')).toBeVisible();
        await page.locator('#ia-ok').click();
        await expect(page.locator('#picker')).toBeVisible();
        await expect(page.locator('#pk-home')).toBeHidden();
      });
    });
  }

  test('sits on the list\'s edges, whole and readable, on 360, 375 and 390 phones and a short one, in 큰 글씨 and not', async ({ page }) => {
    await page.goto('/');
    for (const big of [false, true]) {
      if (big) await bigText(page);
      for (const [width, height] of [[360, 740], [375, 667], [390, 844], [375, 553]] as const) {
        await page.setViewportSize({ width, height });
        await settled(page);
        const where = `${width}×${height}${big ? ' 큰 글씨' : ''}`;
        const [row, list, areas] = [await rect(page, '#pk-home'), await rect(page, '#picker-list'), await rect(page, '#picker-areas')];
        within1px(row.x, list.x, `${where}: on the list's left edge`);
        within1px(row.x + row.width, list.x + list.width, `${where}: on the list's right edge`);
        expect(row.y + row.height, `${where}: above the list`).toBeLessThanOrEqual(list.y + 0.5);
        expect(row.y, `${where}: under the areas`).toBeGreaterThanOrEqual(areas.y + areas.height - 0.5);
        // The icon's tile on the course rows' left edge, as the menu's rows have theirs.
        within1px((await rect(page, '#pk-home .nc-ico')).x, (await rect(page, '#picker-list .course')).x, `${where}: the icon on the rows' edge`);
        const area = await pressArea(page, '#pk-home');
        expect(Math.min(area.width, area.height), `${where}: big enough to press`).toBeGreaterThanOrEqual(48);
        // The row's own words whole (the list's course lines end in … by design, v23).
        expect(await layoutFaults(page, '#pk-home'), where).toEqual([]);
        const words = await contrastOf(page, ['#pk-home .pk-home-t', '#pk-home .pk-home-go'].map((sel) => ({ sel, min: 4.5, unders: ['--rough'] })));
        expect(words.filter((r) => !(r.ratio! >= r.min)).map((r) => `${where} ${r.sel}: ${r.ratio?.toFixed(2)}`)).toEqual([]);
      }
      await page.setViewportSize({ width: 1280, height: 720 });
    }
  });

  // v52 (the user's pick of three concepts): the row's icon is the app's own on a phone, a lime + on the phone's corner, so
  // it reads as "this app, on your home screen" and follows the app's icon (the tab's icon file itself). 44px, and 48 in
  // 큰 글씨 as the golf glyphs grow with the words. The + is ringed in the deep rough, so the lime never meets the phone's
  // light edge.
  test('shows the app\'s own icon on a phone with a lime + on its corner: loaded, 44px (48 in 큰 글씨) on the row\'s midline, the + readable', async ({ page }) => {
    await page.goto('/');
    const img = page.locator('#pk-home .pk-phone img');
    await expect(img).toHaveAttribute('alt', '');
    expect(await img.getAttribute('src'), 'the tab\'s icon file').toBe(await page.locator('link[rel="icon"]').getAttribute('href'));
    await expect.poll(() => img.evaluate((i: HTMLImageElement) => (i.complete ? i.naturalWidth : 0)), 'loaded').toBeGreaterThan(0);
    await expect(page.locator('#pk-home .pk-plus svg[data-icon="plus"]')).toHaveCount(1);
    /** The badge's lime as a mark in the icon's place, so contrastOf reads it on the row's glass over the rough. */
    const limeOnGlass = async () => {
      await page.locator('#pk-home .nc-ico').evaluate((el) => {
        const probe = el.appendChild(document.createElement('i'));
        probe.id = 'lime-probe';
        probe.textContent = '+';
        probe.style.color = getComputedStyle(el.querySelector('.pk-plus')!).backgroundColor;
      });
      const [lime] = await contrastOf(page, [{ sel: '#lime-probe', min: 3, unders: ['--rough'] }]);
      await page.locator('#lime-probe').evaluate((el) => el.remove());
      return lime.ratio;
    };
    for (const big of [false, true]) {
      if (big) await bigText(page);
      const [size, phone, app, plus] = big ? [48, [30, 48], 20, 20] : [44, [28, 44], 18, 18];
      for (const [width, height] of [[360, 740], [375, 667], [390, 844], [375, 553]] as const) {
        await page.setViewportSize({ width, height });
        await settled(page);
        const where = `${width}×${height}${big ? ' 큰 글씨' : ''}`;
        const [row, area, frame, icon, badge, words] = await Promise.all(['#pk-home', '#pk-home .nc-ico', '#pk-home .pk-phone', '#pk-home .pk-phone img', '#pk-home .pk-plus', '#pk-home .pk-home-t'].map((sel) => rect(page, sel)));
        expect([area.width, area.height].map(Math.round), `${where}: the icon's area`).toEqual([size, size]);
        expect([frame.width, frame.height].map(Math.round), `${where}: the phone`).toEqual(phone);
        within1px(midY(frame), midY(row), `${where}: the phone on the row's midline`);
        within1px(midX(frame), midX(area), `${where}: the phone in the middle of its area`);
        expect(Math.round(icon.width), `${where}: the app's icon`).toBe(app);
        within1px(midX(icon), midX(frame), `${where}: the app's icon in the phone's middle`);
        within1px(midY(icon), midY(frame), `${where}: the app's icon in the phone's middle`);
        expect([badge.width, badge.height].map(Math.round), `${where}: the +`).toEqual([plus, plus]);
        // On the phone's lower right corner, inside the row and clear of its words.
        const [right, bottom] = [frame.x + frame.width, frame.y + frame.height];
        expect(badge.x < right && right < badge.x + badge.width && badge.y < bottom && bottom < badge.y + badge.height, `${where}: the + on the phone's corner`).toBe(true);
        expect(badge.x + badge.width, `${where}: the + clear of the words`).toBeLessThanOrEqual(words.x - 8);
        expect(badge.y + badge.height, `${where}: the + inside the row`).toBeLessThanOrEqual(row.y + row.height - 4);
        // The row as tall as before in 큰 글씨, its words setting it; 60px in the plain size, the icon's 44 and 8px round.
        if (big) expect(row.height, `${where}: the row, as tall as its words`).toBeCloseTo(words.height + 16, 0);
        else expect(row.height, `${where}: the row`).toBeCloseTo(60, 0);
      }
      // What lies under the + and what is on it: its ring all round, the row's glass past it, and the + on its lime.
      const ring = await page.locator('#pk-home .pk-plus').evaluate((el) => {
        const s = getComputedStyle(el);
        return { fill: s.backgroundColor, ring: s.outlineColor, width: parseFloat(s.outlineWidth), style: s.outlineStyle };
      });
      expect(ring.fill, 'an opaque lime').toMatch(/^rgb\(\d+, \d+, \d+\)$/);
      expect(ring.ring, 'an opaque ring').toMatch(/^rgb\(\d+, \d+, \d+\)$/);
      expect([ring.style, ring.width >= 2], 'a ring all round, 2px or more').toEqual(['solid', true]);
      expect(await contrastBetween(page, ring.fill, ring.ring), 'the + on its ring').toBeGreaterThanOrEqual(3);
      expect(await limeOnGlass(), 'the + on the row\'s glass').toBeGreaterThanOrEqual(3);
      const [on] = await contrastOf(page, [{ sel: '#pk-home .pk-plus', min: 3, unders: ['--rough'] }]);
      expect(on.ratio, 'the + on its lime').toBeGreaterThanOrEqual(3);
      await page.setViewportSize({ width: 1280, height: 720 });
    }
  });

  test.describe('zoomed to 200% and in a wider type', () => {
    test.use({ bypassCSP: true });
    for (const [width, height, big, wider] of [[195, 422, false, false], [195, 422, true, false], [360, 740, false, true]] as const) {
      test(`at ${width}×${height}${big ? ' in 큰 글씨' : ''}${wider ? ' in a wider type' : ''}: whole, nothing cut or on anything`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await page.goto('/');
        if (big) await bigText(page);
        if (wider) await page.addStyleTag({ content: WIDER });
        await settled(page);
        await expect(page.locator('#pk-home')).toBeVisible();
        expect(await page.locator('#pk-home').evaluate((el) => [...el.querySelectorAll(':scope > span')].filter((s) => s.scrollWidth > s.clientWidth + 0.5).map((s) => s.className))).toEqual([]);
        const area = await pressArea(page, '#pk-home');
        expect(Math.min(area.width, area.height)).toBeGreaterThanOrEqual(width < 300 ? 24 : 48);
        // Between the areas and the list, its own words whole (the list's course lines end in … by design, v23).
        const [row, list, areas] = [await rect(page, '#pk-home'), await rect(page, '#picker-list'), await rect(page, '#picker-areas')];
        expect(row.y + row.height, 'above the list').toBeLessThanOrEqual(list.y + 0.5);
        expect(row.y, 'under the areas').toBeGreaterThanOrEqual(areas.y + areas.height - 0.5);
        expect(await layoutFaults(page, '#pk-home')).toEqual([]);
        expect(await sideScroll(page)).toBe(0);
      });
    }
  });
});

/* ---------- v48: 큰 글씨 on every screen, the sizes in rem, and the narrow and zoomed screens ---------- */

/** Turns 큰 글씨 on as the menu's switch keeps it, and reloads. */
async function bigText(page: Page) {
  await page.evaluate((key) => localStorage.setItem(key, JSON.stringify({ ...JSON.parse(localStorage.getItem(key) ?? '{}'), big: true })), PREFS_KEY);
  await page.reload();
  await expect(page.locator('body')).toHaveClass(/big/);
}

/**
 * The size of every word on the screen in front (the open modal dialog, or the page), keyed by its text and its place
 * among words with the same text, so the same word is found again with 큰 글씨 on. Hidden words, and those kept for the
 * screen reader alone, are left out.
 */
const wordSizes = (page: Page) => page.evaluate(() => {
  const shut = (el: Element) => {
    for (let p: Element | null = el; p; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) === 0 || /^inset\(50%/.test(s.clipPath)) return true;
      // v56: the name plate's capitals are a mark (10px), as Range Note's engraved name, not words to read; the v56
      // test pins them on their own.
      if (p.matches('[hidden], dialog:not([open]), .sr-only, svg, .pk-brand')) return true;
    }
    return false;
  };
  const scope = [...document.querySelectorAll('dialog')].filter((d) => d.matches(':modal')).pop() ?? document.body;
  const seen = new Map<string, number>();
  const out: [string, number][] = [];
  const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const text = n.textContent!.trim().replace(/\s+/g, ' ');
    if (!text || shut(n.parentElement!)) continue;
    const range = document.createRange();
    range.selectNodeContents(n);
    const r = range.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) continue;
    const i = seen.get(text) ?? 0;
    seen.set(text, i + 1);
    out.push([`${text.slice(0, 24)} #${i}`, parseFloat(getComputedStyle(n.parentElement!).fontSize)]);
  }
  return out;
});

/**
 * 큰 글씨 on every screen (v48, the user's call): each text step grows, 13→16, 15→18 and 17→20, and no word shrinks
 * (the hole ring's and the badge's own numbers keep their size). With it off, no word is under 13px.
 */
function expectGrown(off: [string, number][], on: [string, number][], where: string) {
  const big = new Map(on);
  const STEP: Record<string, number> = { 13: 16, 15: 18, 17: 20 };
  const found = off.filter(([key]) => big.has(key));
  expect(found.length, `${where}: words found again in 큰 글씨 (${found.length} of ${off.length})`).toBeGreaterThan(off.length * 0.9);
  const fell = found.filter(([key, size]) => big.get(key)! < (STEP[String(size)] ?? size) - 0.01).map(([key, size]) => `${key}: ${size} → ${big.get(key)}`);
  expect(fell, `${where}: words that did not grow a step`).toEqual([]);
  expect(Math.min(...off.map(([, s]) => s)), `${where}: the smallest word`).toBeGreaterThanOrEqual(13);
  expect(Math.min(...on.map(([, s]) => s)), `${where}: the smallest word in 큰 글씨`).toBeGreaterThanOrEqual(16);
}

test.describe('큰 글씨 on every screen, measured word by word (v48)', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

  test('코스 선택: every word grows a step', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#picker')).toBeVisible();
    await settled(page);
    const off = await wordSizes(page);
    await bigText(page);
    await expect(page.locator('#picker')).toBeVisible();
    await settled(page);
    expectGrown(off, await wordSizes(page), '코스 선택');
  });

  test('지난 라운드 and 넣기: every word grows a step', async ({ page }) => {
    await open(page);
    await seedHistory(page, [10, 12, 8]);
    const measure = async () => {
      await showPast(page);
      await settled(page);
      const past = await wordSizes(page);
      await openQuickEntry(page);
      await settled(page);
      const quick = await wordSizes(page);
      await page.locator('#qe-cancel').click();
      await expect(page.locator('#quick')).toBeHidden();
      return { past, quick };
    };
    const off = await measure();
    await bigText(page);
    const on = await measure();
    expectGrown(off.past, on.past, '지난 라운드');
    expectGrown(off.quick, on.quick, '넣기');
  });

  test('기록, 스코어카드, 분석 and the menu: every word grows a step', async ({ page }) => {
    await open(page);
    await seed(page, SEVEN_HOLES, 5);
    const measure = async () => {
      await showEntry(page);
      await atRest(page);
      const entry = await wordSizes(page);
      await showCard(page);
      await page.getByRole('radio', { name: '스코어카드', exact: true }).click();
      await settled(page);
      const card = await wordSizes(page);
      await page.getByRole('radio', { name: '분석', exact: true }).click();
      await settled(page);
      const analysis = await wordSizes(page);
      await menu(page);
      await settled(page);
      const sheet = await wordSizes(page);
      await closeMenu(page);
      return { entry, card, analysis, sheet };
    };
    const off = await measure();
    await bigText(page);
    const on = await measure();
    expectGrown(off.entry, on.entry, '기록');
    expectGrown(off.card, on.card, '스코어카드');
    expectGrown(off.analysis, on.analysis, '분석');
    expectGrown(off.sheet, on.sheet, '메뉴');
  });

  test('the round summary: every word grows a step', async ({ page }) => {
    const summary = async (big: boolean) => {
      await open(page);
      if (big) await bigText(page);
      await seed(page, { 0: { driver: 1, approach: 1, putts: 2 }, 1: { driver: 1, approach: 1, putts: 1 }, 2: { driver: 1, ob: 1, approach: 3, putts: 2 } }, 3);
      await showCard(page);
      await page.locator('#finish-round').click();
      await page.getByRole('button', { name: '그대로 마치기' }).click();
      await expect(page.locator('#summary')).toBeVisible();
      await settled(page);
      const sizes = await wordSizes(page);
      await page.evaluate(() => localStorage.clear());
      return sizes;
    };
    const off = await summary(false);
    expectGrown(off, await summary(true), '요약');
  });
});

/**
 * What goes wrong when a screen is narrow or its words big (v48), in the modal dialog in front or on the page: the page
 * scrolling sideways, words or a control off the screen, a control lying on another, a control's words spilling out
 * of it, other words lying on a control, and words cut short. Hidden things and the screen reader's words are left out,
 * and so is the tab bar, which floats over the paper screens as they scroll clear of it (checked on its own below). The
 * long-press coach mark and the capsules' counts lie on the capsules on purpose; they are only checked to stay on the
 * screen. v50: `within` names the dialog to check where two are open (the last open modal is not the last in the page:
 * 지난 라운드 열기 is appended at the page's end, so a sheet opened over it comes before it).
 */
const layoutFaults = (page: Page, within?: string) => page.evaluate((sel) => {
  const faults: string[] = [];
  const vw = document.documentElement.clientWidth;
  const shut = (el: Element) => {
    for (let p: Element | null = el; p; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) === 0 || /^inset\(50%/.test(s.clipPath)) return true;
      // v56: the name plate's capitals are a mark (10px), as Range Note's engraved name, not words to read; the v56
      // test pins them on their own.
      if (p.matches('[hidden], dialog:not([open]), .sr-only, svg, .pk-brand')) return true;
    }
    return false;
  };
  const name = (el: Element) => (el.id ? `#${el.id}` : `${el.tagName.toLowerCase()}${[...el.classList].map((c) => `.${c}`).join('')}`);
  type Box = { l: number; t: number; r: number; b: number };
  /** The part of a box that its scrolling and clipping ancestors (and, for words, their own box) leave in view. */
  const shown = (el: Element, box?: Box): Box => {
    const v = box ? { ...box } : (({ left, top, right, bottom }) => ({ l: left, t: top, r: right, b: bottom }))(el.getBoundingClientRect());
    for (let p = box ? el : el.parentElement; p; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (s.overflowX === 'visible' && s.overflowY === 'visible') continue;
      const c = p.getBoundingClientRect();
      v.l = Math.max(v.l, c.left); v.t = Math.max(v.t, c.top); v.r = Math.min(v.r, c.right); v.b = Math.min(v.b, c.bottom);
    }
    return v;
  };
  const meet = (a: Box, b: Box) => ({ w: Math.min(a.r, b.r) - Math.max(a.l, b.l), h: Math.min(a.b, b.b) - Math.max(a.t, b.t) });
  const scope = (sel ? document.querySelector(sel) : null) ?? [...document.querySelectorAll('dialog')].filter((d) => d.matches(':modal')).pop() ?? document.body;
  const sideways = document.documentElement.scrollWidth - vw;
  if (sideways > 0.5) faults.push(`the page scrolls sideways by ${sideways}px`);
  const CONTROL = 'button, a[href], input, select, textarea, summary, [role="tab"], [role="switch"], [role="radio"]';
  const controls = [...scope.querySelectorAll(CONTROL)].filter((el) => !el.closest('.tabbar') && !shut(el))
    .map((el) => ({ el, box: shown(el) }))
    .filter(({ box }) => box.r - box.l >= 1 && box.b - box.t >= 1);
  for (const { el, box } of controls) {
    if (box.l < -0.5 || box.r > vw + 0.5) faults.push(`${name(el)} runs off the screen (${Math.round(box.l)} to ${Math.round(box.r)})`);
  }
  for (let i = 0; i < controls.length; i++) {
    for (let j = i + 1; j < controls.length; j++) {
      const [a, b] = [controls[i], controls[j]];
      if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
      const m = meet(a.box, b.box);
      if (m.w > 1 && m.h > 1) faults.push(`${name(a.el)} lies on ${name(b.el)} (${Math.round(m.w)}×${Math.round(m.h)})`);
    }
  }
  const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const text = n.textContent!.trim().replace(/\s+/g, ' ');
    const el = n.parentElement!;
    if (!text || el.closest('.tabbar') || shut(el)) continue;
    const range = document.createRange();
    range.selectNodeContents(n);
    const own = el.closest(CONTROL);
    const ownBox = own?.getBoundingClientRect();
    for (const r of range.getClientRects()) {
      if (r.width < 1 || r.height < 1) continue;
      const v = shown(el, { l: r.left, t: r.top, r: r.right, b: r.bottom });
      if (v.r - v.l < 1 || v.b - v.t < 1) continue;
      if (v.l < -0.5 || v.r > vw + 0.5) faults.push(`"${text.slice(0, 20)}" runs off the screen (${Math.round(v.l)} to ${Math.round(v.r)})`);
      if (own && ownBox && (r.left < ownBox.left - 1 || r.right > ownBox.right + 1 || r.top < ownBox.top - 1 || r.bottom > ownBox.bottom + 1)) {
        faults.push(`"${text.slice(0, 20)}" spills out of ${name(own)}`);
      }
      // The coach mark and a capsule's count lie on the capsule's halves by design (the count on their midline).
      if (el.closest('.coach, .num-row')) continue;
      // The scorecard's held label and 전반/후반 columns cover the hole columns that scroll under them (v48).
      const held = el.closest('.ct-lbl, .ct-sum');
      for (const c of controls) {
        if (c.el === own || c.el.contains(el) || (held && held.parentElement!.contains(c.el))) continue;
        const m = meet(v, c.box);
        if (m.w > 2 && m.h > 2) faults.push(`"${text.slice(0, 20)}" lies on ${name(c.el)}`);
      }
    }
  }
  // Words cut short: a box holding words that its text overruns while it hides the rest (an ellipsis or a clip).
  for (const el of scope.querySelectorAll('*')) {
    if (el.closest('.tabbar, svg') || ![...el.childNodes].some((c) => c.nodeType === 3 && c.textContent!.trim()) || shut(el)) continue;
    const s = getComputedStyle(el);
    if (s.overflowX !== 'visible' && el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1) faults.push(`"${el.textContent!.trim().slice(0, 20)}" is cut short in ${name(el)} (${el.scrollWidth}px in ${el.clientWidth}px)`);
  }
  return [...new Set(faults)];
}, within ?? null);

/**
 * The tab bar (v48): on the screen, each tab's words inside the tab (on two lines where one does not fit, never
 * running into the next), and the tab at least `least` CSS px tall and 24 wide.
 */
const tabBarFaults = (page: Page, least: number) => page.evaluate((min) => {
  const faults: string[] = [];
  const vw = document.documentElement.clientWidth;
  for (const tab of document.querySelectorAll('.tabbar .tab, .tabbar .bar-menu')) {
    const t = tab.getBoundingClientRect();
    const label = tab.querySelector('.tab-label')!;
    const range = document.createRange();
    range.selectNodeContents(label);
    for (const r of range.getClientRects()) {
      if (r.left < t.left - 0.5 || r.right > t.right + 0.5 || r.top < t.top - 0.5 || r.bottom > t.bottom + 0.5) faults.push(`"${label.textContent}" spills out of its tab`);
    }
    if (t.left < -0.5 || t.right > vw + 0.5) faults.push(`${tab.id || tab.className} runs off the screen`);
    if (t.height < min - 0.5 || t.width < 24) faults.push(`${tab.id || tab.className} is ${Math.round(t.width)}×${Math.round(t.height)}`);
  }
  return [...new Set(faults)];
}, least);

/** Each capsule's − on 기록 (v48): whole in the card at rest, above the tab bar, and a tap on its middle lands on it. */
const minusFaults = (page: Page) => page.evaluate(() => {
  const faults: string[] = [];
  const bar = document.querySelector('.tabbar')!.getBoundingClientRect();
  const sheet = document.getElementById('sheet')!;
  const card = sheet.getBoundingClientRect();
  if (sheet.scrollTop > 0) faults.push(`the card is scrolled ${sheet.scrollTop}px`);
  for (const half of document.querySelectorAll<HTMLElement>('#clubs .step.minus')) {
    if (half.getClientRects().length === 0) continue;
    const club = half.closest('.club')!.id || half.closest('.club')!.className;
    const r = half.getBoundingClientRect();
    if (r.bottom > card.bottom + 0.5) faults.push(`${club}: the − ends ${Math.round(r.bottom - card.bottom)}px below the card`);
    if (r.bottom > bar.top + 0.5) faults.push(`${club}: the − reaches ${Math.round(r.bottom - bar.top)}px under the tab bar`);
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    if (!hit || !half.contains(hit)) faults.push(`${club}: a tap on the −'s middle lands on ${hit ? hit.id || hit.className : 'nothing'}`);
  }
  return faults;
});

/** The capsules' halves at least `least` CSS px tall and 24 wide: 48px on the phone's own screen at its zoom (v48). */
const capsuleFaults = (page: Page, least: number) => page.locator('#clubs .step').evaluateAll((list, min) => list
  .filter((el) => el.getClientRects().length > 0)
  .map((el) => el.getBoundingClientRect())
  .filter((r) => r.height < min - 0.5 || r.width < 24)
  .map((r) => `a half of ${Math.round(r.width)}×${Math.round(r.height)}`), least);

// The narrow and zoomed screens (v48): a 320px phone (WCAG 1.4.10's width), a 360px phone at 130% (277×569) and a
// 390px phone at 200% (195×422). Zoomed, a CSS pixel is that much bigger on the glass, so a target needs 48px ÷ the zoom.
for (const [width, height, zoom] of [[320, 568, 1], [277, 569, 1.3], [195, 422, 2]] as const) {
  test.describe(`on a ${width}×${height} screen (${zoom === 1 ? 'a small phone' : `${Math.round(zoom * 100)}% zoom`}, v48)`, () => {
    test.use({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    const least = Math.floor(48 / zoom);

    for (const big of [false, true]) {
      test(`every screen fits${big ? ' in 큰 글씨' : ''}: nothing off the screen, on another or cut short, each − in view`, async ({ page }) => {
        await page.goto('/');
        if (big) await bigText(page);
        await expect(page.locator('#picker')).toBeVisible();
        await settled(page);
        expect.soft(await layoutFaults(page), '코스 선택').toEqual([]);
        await page.getByRole('button', { name: '이 코스로 시작' }).click();
        await expect(page.locator('#picker')).toBeHidden();
        await atRest(page);
        // The first round's hole 1, with the long-press coach mark on the capsules.
        expect.soft(await layoutFaults(page), '기록, hole 1').toEqual([]);
        expect.soft(await minusFaults(page), '기록, hole 1: the −').toEqual([]);
        await seed(page, SEVEN_HOLES, 5);
        await seedHistory(page, [10, 12, 8]);
        await expect(page.locator('#entry')).toBeVisible();
        await atRest(page);
        expect.soft(await layoutFaults(page), '기록 기본').toEqual([]);
        expect.soft(await minusFaults(page), '기록 기본: the −').toEqual([]);
        expect.soft(await capsuleFaults(page, least), '기록 기본: the halves').toEqual([]);
        expect.soft(await tabBarFaults(page, least), '탭 막대').toEqual([]);
        await modeTab(page, '상세').click();
        if (await page.locator('#split-tip').isVisible()) await page.locator('#split-tip').click();
        await atRest(page);
        expect.soft(await layoutFaults(page), '기록 상세').toEqual([]);
        expect.soft(await capsuleFaults(page, least), '기록 상세: the halves').toEqual([]);
        await modeTab(page, '기본').click();
        await showCard(page);
        await settled(page);
        expect.soft(await layoutFaults(page), '스코어카드').toEqual([]);
        await page.getByRole('radio', { name: '분석', exact: true }).click();
        await settled(page);
        expect.soft(await layoutFaults(page), '분석').toEqual([]);
        await page.getByRole('radio', { name: '스코어카드', exact: true }).click();
        await showPast(page);
        await settled(page);
        expect.soft(await layoutFaults(page), '지난 라운드').toEqual([]);
        await pastItems(page).first().click();
        await expect(page.locator('#past')).toBeVisible();
        await settled(page);
        expect.soft(await layoutFaults(page), '지난 라운드 하나').toEqual([]);
        await page.locator('#past-close').click();
        await expect(page.locator('#past')).toBeHidden();
        await openQuickEntry(page);
        await settled(page);
        expect.soft(await layoutFaults(page), '넣기').toEqual([]);
        await page.locator('#qe-cancel').click();
        await expect(page.locator('#quick')).toBeHidden();
        await menu(page);
        await settled(page);
        expect.soft(await layoutFaults(page), '메뉴').toEqual([]);
        await closeMenu(page);
        expect(await sideScroll(page)).toBe(0);
      });
    }
  });
}

// A browser whose own text size is 'large' (v48: Chrome's 20px default, a 125% root): every word grows with it, as the
// sizes are in rem now, and the screens still hold it.
test.describe('with the browser\'s text at 125% (v48)', () => {
  // Only to add the root's size: the page's own CSP blocks injected styles.
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, bypassCSP: true });
  const ROOT = 'html { font-size: 125%; }';

  test('every word is a quarter larger, and nothing runs off, lies on another or is cut short', async ({ page }) => {
    await open(page);
    await seed(page, SEVEN_HOLES, 5);
    await seedHistory(page, [10, 12, 8]);
    await expect(page.locator('#entry')).toBeVisible();
    await atRest(page);
    const before = await wordSizes(page);
    await page.addStyleTag({ content: ROOT });
    await atRest(page);
    const after = new Map(await wordSizes(page));
    // The words at the text steps follow the root: 13→16.25, 15→18.75, 17→21.25.
    const steps = before.filter(([, s]) => [13, 15, 17].includes(s));
    expect(steps.length).toBeGreaterThan(5);
    for (const [key, size] of steps) expect(after.get(key), key).toBeCloseTo(size * 1.25, 1);
    expect.soft(await layoutFaults(page), '기록').toEqual([]);
    expect.soft(await minusFaults(page), '기록: the −').toEqual([]);
    expect.soft(await tabBarFaults(page, 48), '탭 막대').toEqual([]);
    await showCard(page);
    await settled(page);
    expect.soft(await layoutFaults(page), '스코어카드').toEqual([]);
    await showPast(page);
    await settled(page);
    expect.soft(await layoutFaults(page), '지난 라운드').toEqual([]);
    await menu(page);
    await settled(page);
    expect.soft(await layoutFaults(page), '메뉴').toEqual([]);
  });
});

/* ---------- v49: 넣기 hole by hole from hole 1, with how far it has come ---------- */

/** The progress under the total: "7/18" for the eye, "18홀 중 7홀 넣음" for a screen reader. */
const qeProgress = (page: Page) => page.locator('#qe-progress > [aria-hidden="true"]');

/** v50 (B1): a hole in 넣기's two steps: its strokes chip, then its putts chip (or 모름) where the hole takes putts. */
async function qeHole(page: Page, strokes: string, putts = '모름') {
  await qeChip(page, strokes).click();
  if (await page.locator('#quick .qe-putts').isVisible()) await qeChip(page, putts).click();
}

// v49: hole by hole from hole 1. v50 (B1, the user's call "늘 두 단계"): each hole's strokes, then its putts (1 to 5, or
// 모름), then the next hole: 36 taps at most for 18 holes. A hole's putts show in its cell and wherever the round goes;
// a hole whose putts were 모름 reads – as before.
test('넣기 takes a round hole by hole from hole 1: strokes then putts, 36 taps, the progress counting whole holes (v49, v50)', async ({ page }) => {
  await useShare(page, 'files');
  await open(page);
  await openQuickEntry(page);
  await expect(page.locator('#qe-guide')).toHaveText("1번 홀부터 타수, 퍼트 칩을 차례로 누르세요. 파인 홀은 '파', 모르면 '모름'. 넣은 기록은 타수와 퍼트만 남아요.");
  await expect(qeCell(page, 1)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#qe-at')).toHaveText('1번 홀');
  await expect(page.locator('#qe-to-putts')).toBeDisabled();
  await expect(qeProgress(page)).toHaveText('0/18');
  await expect(page.locator('#qe-progress .sr-only')).toHaveText('18홀 중 0홀 넣음');
  // A bogey round: each hole's strokes and putts in turn, the next hole picked by itself; two putts a hole, three on the
  // double bogeys, one on hole 4, and 모름 on hole 18.
  const deltas = [1, 0, 1, 0, 2, 1, 0, 1, 1, 0, 1, 1, 0, 1, 2, 0, 1, 1];
  const putts = deltas.map((d, i) => (i === 17 ? '모름' : i === 3 ? '1' : d === 2 ? '3' : '2'));
  let taps = 0;
  for (const [i, d] of deltas.entries()) {
    await expect(qeCell(page, i + 1)).toHaveAttribute('aria-pressed', 'true');
    await qeChip(page, d ? `+${d}` : '파').click();
    taps += 1;
    // The same hole's putts next: the chips turn, and the hole is not in until they are given.
    await expect(qeCell(page, i + 1)).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#quick .qe-putts')).toBeVisible();
    await expect(page.locator('#quick .qe-chips:not(.qe-putts)')).toBeHidden();
    await expect(page.locator('#qe-to-putts')).toHaveAttribute('aria-pressed', 'true');
    await expect(qeProgress(page)).toHaveText(`${i}/18`);
    await qeChip(page, putts[i]).click();
    taps += 1;
    await expect(qeProgress(page)).toHaveText(`${i + 1}/18`);
  }
  expect(taps).toBeLessThanOrEqual(36);
  await expect(page.locator('#qe-progress .sr-only')).toHaveText('18홀 중 18홀 넣음');
  await expect(qeCell(page, 1).locator('.qe-p')).toHaveText('2');
  await expect(qeCell(page, 18).locator('.qe-p')).toHaveText('–');
  await expect(qeCell(page, 4)).toHaveAttribute('aria-label', /^4번 홀 파 \d, \d+타, 퍼트 1$/);
  await expect(page.locator('#qe-total')).toHaveText('86타 (+14)');
  await page.locator('#qe-save').click();
  // Every hole decided: nothing to ask.
  await expect(page.locator('#qe-ask')).toBeHidden();
  await expect(page.locator('#quick')).toBeHidden();
  const item = page.locator('#history-list li').first();
  await expect(item).toContainText('86타');
  // Putts on 17 of the 18 holes: the list leaves them out, as it does for any round without them on every hole.
  await expect(item).toContainText('18홀, 넣은 기록');
  await item.locator('button').first().click();
  const past = page.locator('#past');
  await expect(past).toBeVisible();
  const given = putts.slice(0, 17).map((p) => p);
  await expect(past.locator('.ct-col .c-putt')).toHaveText([...given, '–']);
  // The front nine has putts on every hole, so its sum; the back nine has one without.
  const front = putts.slice(0, 9).reduce((s, p) => s + Number(p), 0);
  await expect(past.locator('.ct-sum .c-putt')).toHaveText([String(front), '–']);
  await expect(past.locator('.entered-note')).toHaveText('넣은 기록은 타수와 퍼트만 있어요. 퍼트와 그린 적중은 퍼트를 넣은 17홀로 셌어요. 벌타는 세지 않아요.');
  await expect(past.locator('#past-analysis .metrics dt').first()).toHaveText('평균 퍼트');
  await expect(past.locator('.round-actions')).toHaveAttribute('data-state', 'ready');
  await past.locator('#past-share').click();
  await expect.poll(async () => (await sharedData(page)).length).toBe(1);
  const text = (await sharedData(page))[0].text ?? '';
  expect(text).toContain('홀별 타수와 퍼트를 넣은 기록입니다(퍼트는 17홀). 벌타·샷은 기록하지 않았습니다.');
  expect(text).toMatch(/^1번 Par\d: \d+타 \(\+1\) 퍼2$/m);
  expect(text).toMatch(/^18번 Par\d: \d+타 \(\+1\)$/m);
});

test('a hole\'s putts in 넣기 are fewer than its strokes, an ace takes none, and 퍼트 goes back to a hole\'s putts alone (v50)', async ({ page }) => {
  await open(page);
  await openQuickEntry(page);
  const pars = await qePars(page);
  // Hole 1 (a par 4) in 3: one or two putts, not three or more.
  await qeChip(page, '−1').click();
  for (const n of ['1', '2']) await expect(qeChip(page, n)).toBeEnabled();
  for (const n of ['3', '4', '5']) await expect(qeChip(page, n)).toBeDisabled();
  await qeChip(page, '2').click();
  await expect(qeCell(page, 1).locator('.qe-p')).toHaveText('2');
  await expect(qeCell(page, 2)).toHaveAttribute('aria-pressed', 'true');
  // 퍼트 is off on a hole without strokes yet.
  await expect(page.locator('#qe-to-putts')).toBeDisabled();
  // Hole 4, a par 3, in one: an ace takes no putts (0 is none entered), so straight on to hole 5.
  expect(pars[3]).toBe(3);
  await qeCell(page, 4).click();
  await qeChip(page, '−2').click();
  await expect(qeCell(page, 4).locator('b')).toHaveText('1');
  await expect(page.locator('#quick .qe-putts')).toBeHidden();
  await expect(qeCell(page, 4).locator('.qe-p')).toHaveText('');
  await expect(qeCell(page, 5)).toHaveAttribute('aria-pressed', 'true');
  // 퍼트 opens hole 1's putts alone, the putts given marked.
  await qeCell(page, 1).click();
  await page.locator('#qe-to-putts').click();
  await expect(page.locator('#quick .qe-putts')).toBeVisible();
  await expect(qeChip(page, '2')).toHaveAttribute('aria-pressed', 'true');
  await qeChip(page, '1').click();
  await expect(qeCell(page, 1).locator('.qe-p')).toHaveText('1');
  // Down to as many strokes as its putts, a hole's putts are asked again: hole 1 in 3 with 2 putts, then in 2.
  await qeCell(page, 1).click();
  await page.locator('#qe-to-putts').click();
  await qeChip(page, '2').click();
  await qeCell(page, 1).click();
  await qeChip(page, '−2').click();
  await expect(qeCell(page, 1)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#quick .qe-putts')).toBeVisible();
  await expect(qeCell(page, 1).locator('.qe-p')).toHaveText('');
});

test('fixing an earlier hole in 넣기 leads back to where entering stopped (v49)', async ({ page }) => {
  await open(page);
  await openQuickEntry(page);
  for (let i = 0; i < 5; i++) await qeHole(page, '파', '2');
  await expect(qeCell(page, 6)).toHaveAttribute('aria-pressed', 'true');
  await qeCell(page, 2).click();
  await qeChip(page, '+1').click();
  // Hole 3 is in already (v50: its putts too, still fewer than its strokes): the next chip goes to hole 6, the first one
  // still to enter.
  await expect(qeCell(page, 6)).toHaveAttribute('aria-pressed', 'true');
  await expect(qeCell(page, 2)).toHaveAttribute('aria-label', /^2번 홀 파 \d, \d+타, 퍼트 2$/);
  await expect(qeProgress(page)).toHaveText('5/18');
});

/* ---------- v49: 넣기 tells a cell not pressed from one entered, takes 모름, and asks once before saving ---------- */

/** Each cell's par, from its small line while it is empty ("파 4"). */
const qePars = async (page: Page) => (await page.locator('#quick .qe-cell .qe-d').allTextContents()).map((t) => Number(t.replace('파 ', '')));

test('넣기 shows a cell not pressed as an empty slot, takes 모름 for a hole not remembered, and totals only the holes entered (v49)', async ({ page }) => {
  await open(page);
  await openQuickEntry(page);
  const pars = await qePars(page);
  await expect(page.locator('#quick .qe-cell.empty')).toHaveCount(18);
  await expect(qeCell(page, 1)).toHaveAttribute('aria-label', `1번 홀 파 ${pars[0]}, 아직 안 넣음`);
  await expect(qeChip(page, '모름')).toHaveText('– 모름');
  await qeHole(page, '파');
  await qeHole(page, '+1');
  await qeChip(page, '모름').click();
  await expect(qeCell(page, 3)).toHaveAttribute('aria-label', `3번 홀 파 ${pars[2]}, 모름`);
  await expect(qeCell(page, 3).locator('b')).toHaveText('–');
  await expect(qeCell(page, 1).locator('b')).toHaveText(String(pars[0]));
  await expect(qeCell(page, 4)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#quick .qe-cell.empty')).toHaveCount(15);
  await expect(qeProgress(page)).toHaveText('3/18');
  // An empty slot reads as one: no fill, a dashed edge; an entered cell keeps its fill.
  const look = (n: number) => qeCell(page, n).evaluate((el) => { const s = getComputedStyle(el); return { fill: s.backgroundColor, edge: s.outlineStyle }; });
  expect(await look(5)).toEqual({ fill: 'rgba(0, 0, 0, 0)', edge: 'dashed' });
  expect((await look(1)).edge).toBe('none');
  expect((await look(1)).fill).not.toBe('rgba(0, 0, 0, 0)');
  // Hole 1 at its par and hole 2 a bogey: 모름 and the empty holes count nowhere.
  await expect(page.locator('#qe-total')).toHaveText(`${pars[0] + pars[1] + 1}타 (+1)`);
});

test('saving 넣기 with cells not pressed asks once: 비워 두기 leaves them out of every total, 파로 저장 keeps them as pars (v49)', async ({ page }) => {
  await useShare(page, 'files');
  await open(page);
  await openQuickEntry(page);
  const pars = await qePars(page);
  // Holes 1–6 as bogeys, 7–18 not pressed.
  for (let i = 0; i < 6; i++) await qeHole(page, '+1');
  const six = pars.slice(0, 6).reduce((s, p) => s + p + 1, 0);
  await expect(page.locator('#qe-total')).toHaveText(`${six}타 (+6)`);
  await page.locator('#qe-save').click();
  const ask = page.locator('#qe-ask');
  await expect(ask).toBeVisible();
  await expect(page.locator('#qa-title')).toHaveText('누르지 않은 홀이 있어요');
  await expect(page.locator('#qa-sub')).toHaveText('7~18번 홀을 파로 저장할까요, 비워 둘까요?');
  await expect(page.locator('#qa-none')).toBeHidden();
  // × goes back to entering; nothing is kept.
  await page.locator('#qa-close').click();
  await expect(ask).toBeHidden();
  await expect(page.locator('#quick')).toBeVisible();
  await expect(page.locator('#history-list li')).toHaveCount(0);
  // 비워 두기: a round of six holes, the others counted nowhere.
  await page.locator('#qe-save').click();
  await page.locator('#qa-empty').click();
  await expect(page.locator('#quick')).toBeHidden();
  const item = page.locator('#history-list li').first();
  await expect(item).toContainText(`${six}타`);
  await expect(item).toContainText('6홀, 넣은 기록');
  await item.locator('button').first().click();
  const past = page.locator('#past');
  await expect(past).toBeVisible();
  await expect(past.locator('.tot-n')).toHaveText(`${six}타`);
  await expect(past.locator('.ct-col .c-score')).toHaveText([...Array<RegExp>(6).fill(/^\d+$/), ...Array<string>(12).fill('')]);
  await expect(past.locator('.round-actions')).toHaveAttribute('data-state', 'ready');
  await past.locator('#past-share').click();
  await expect.poll(async () => (await sharedData(page)).length).toBe(1);
  const text = (await sharedData(page))[0].text ?? '';
  expect(text).toContain(`총 ${six}타 (+6) · 6/18홀`);
  expect(text).toMatch(/^6번 Par\d: \d+타 \(\+1\)$/m);
  expect(text).not.toMatch(/^7번 Par/m);
  await page.locator('#past-close').click();
  // 파로 저장: the same six, the twelve others at par, a full round.
  await openQuickEntry(page);
  await page.locator('#qe-date').fill('2026-11-01');
  for (let i = 0; i < 6; i++) await qeHole(page, '+1');
  await page.locator('#qe-save').click();
  await page.locator('#qa-par').click();
  await expect(page.locator('#quick')).toBeHidden();
  const full = page.locator('#history-list li').nth(1);
  await expect(full).toContainText(`${pars.reduce((s, p) => s + p, 0) + 6}타`);
  await expect(full).toContainText('18홀, 넣은 기록');
});

test('넣기 keeps nothing all 모름, and with nothing entered only 파로 저장 can answer (v49)', async ({ page }) => {
  await open(page);
  await openQuickEntry(page);
  await page.locator('#qe-save').click();
  await expect(page.locator('#qa-sub')).toHaveText('1~18번 홀을 파로 저장할까요, 비워 둘까요?');
  await expect(page.locator('#qa-empty')).toBeDisabled();
  await expect(page.locator('#qa-none')).toHaveText('넣은 홀이 없어 비워 둘 수 없어요.');
  await page.keyboard.press('Escape');
  await expect(page.locator('#qe-ask')).toBeHidden();
  await expect(page.locator('#quick')).toBeVisible();
  for (let i = 0; i < 18; i++) await qeChip(page, '모름').click();
  await expect(page.locator('#qe-save')).toBeDisabled();
  await expect(page.locator('#qe-none')).toHaveText('타수를 넣은 홀이 하나는 있어야 저장할 수 있어요.');
  await expect(qeProgress(page)).toHaveText('18/18');
});

// 넣기 on the sizes v48 checks: a 360px phone, a 320px one, 130% (277×569) and 200% (195×422). A chip is at least 48px
// ÷ the zoom each way, 모름 two columns wide, the chips' rows on the cells' columns, and the question fits too.
for (const [width, height, zoom] of [[360, 640, 1], [320, 568, 1], [277, 569, 1.3], [195, 422, 2]] as const) {
  test.describe(`넣기 on a ${width}×${height} screen (v49)`, () => {
    test.use({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    const least = Math.floor(48 / zoom);

    for (const big of [false, true]) {
      test(`the cells, the chips and the question before saving fit and line up${big ? ' in 큰 글씨' : ''}`, async ({ page }) => {
        await page.goto('/');
        if (big) await bigText(page);
        await page.getByRole('button', { name: '이 코스로 시작' }).click();
        await expect(page.locator('#picker')).toBeHidden();
        await openQuickEntry(page);
        await qeChip(page, '+1').click();
        await qeChip(page, '모름').click();
        await settled(page);
        expect.soft(await layoutFaults(page), '넣기').toEqual([]);
        const boxes = await page.locator('#quick .qe-chip').evaluateAll((list) => list.map((el) => { const b = el.getBoundingClientRect(); return { left: b.left, right: b.right, top: b.top, width: b.width, height: b.height }; }));
        const cells = await page.locator('#quick .qe-cell').evaluateAll((list) => list.map((el) => { const b = el.getBoundingClientRect(); return { left: b.left, right: b.right }; }));
        const columns = width >= 350 ? 6 : 4;
        const counts = boxes.slice(0, 10);
        const unknown = boxes[10];
        for (const b of boxes) {
          expect(b.height, 'a chip is tall enough').toBeGreaterThanOrEqual(least);
          expect(b.width, 'a chip is wide enough').toBeGreaterThanOrEqual(least);
        }
        for (const b of counts) within1px(b.width, counts[0].width, 'every count chip one width');
        const gap = counts[1].left - counts[0].right;
        within1px(unknown.width, 2 * counts[0].width + gap, '모름 two columns wide');
        expect(new Set(boxes.map((b) => Math.round(b.top))).size, `rows of ${columns}`).toBe(12 / columns);
        // The chips' outer edges on the cells' outer edges.
        within1px(counts[0].left, cells[0].left, 'the chips start where the cells do');
        within1px(Math.max(...boxes.map((b) => b.right)), Math.max(...cells.map((c) => c.right)), 'the chips end where the cells do');
        await page.locator('#qe-save').click();
        await expect(page.locator('#qe-ask')).toBeVisible();
        await settled(page);
        expect.soft(await layoutFaults(page), '넣기: the question').toEqual([]);
        for (const id of ['#qa-par', '#qa-empty', '#qa-close']) {
          const b = (await page.locator(id).boundingBox())!;
          expect(Math.min(b.width, b.height), `${id} big enough`).toBeGreaterThanOrEqual(Math.min(least, 44));
        }
        expect(await sideScroll(page)).toBe(0);
      });
    }
  });
}

// v49: the total keeps its own width with any font. On CI's Linux Chromium "5타 (+1)" came out wider than on the Mac
// and ran onto 취소 at 200% in 큰 글씨: the total's column gave way under its words. Wider letters and other fonts stand
// in for Linux's and Android's (as above), and the longest total, every hole at +7, is the hardest case. Where the three
// do not fit side by side, 취소 and 저장 go under the total together and share that row.
for (const [width, height] of [[360, 640], [320, 568], [277, 569], [195, 422]] as const) {
  test.describe(`넣기's total and buttons on a ${width}×${height} screen, with wider type too (v49)`, () => {
    // Only to add the widening styles: the page's own CSP blocks injected styles.
    test.use({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, bypassCSP: true });

    for (const big of [false, true]) {
      test(`the total never lies on 취소 or 저장, and the two stay side by side${big ? ' in 큰 글씨' : ''}`, async ({ page }) => {
        await page.goto('/');
        if (big) await bigText(page);
        await page.getByRole('button', { name: '이 코스로 시작' }).click();
        await expect(page.locator('#picker')).toBeHidden();
        type Box = { left: number; top: number; right: number; bottom: number };
        /** How far, in px, words run across a button they share a line with (0 when clear). */
        const across = (a: Box, b: Box) => (Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5 ? Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) : 0);
        /** Checks the foot and says whether the buttons sit beside the total (or under it). */
        const check = async (where: string) => {
          await settled(page);
          const m = await page.locator('#quick .qe-foot').evaluate((foot) => {
            const box = (el: Element) => (({ left, top, right, bottom }) => ({ left, top, right, bottom }))(el.getBoundingClientRect());
            const range = document.createRange();
            range.selectNodeContents(foot.querySelector('#qe-total')!);
            const words = [...range.getClientRects()].filter((r) => r.width >= 1).map(({ left, top, right, bottom }) => ({ left, top, right, bottom }));
            return { foot: box(foot), sum: box(foot.querySelector('.qe-sum')!), words, cancel: box(foot.querySelector('#qe-cancel')!), save: box(foot.querySelector('#qe-save')!) };
          });
          for (const w of m.words) {
            expect(across(w, m.cancel), `${where}: the total runs onto 취소 (px)`).toBeLessThanOrEqual(0.5);
            expect(across(w, m.save), `${where}: the total runs onto 저장 (px)`).toBeLessThanOrEqual(0.5);
            expect(w.left, `${where}: the total inside the foot`).toBeGreaterThanOrEqual(m.foot.left - 0.5);
            expect(w.right, `${where}: the total inside the foot`).toBeLessThanOrEqual(m.foot.right + 0.5);
          }
          within1px(m.save.top, m.cancel.top, `${where}: 취소 and 저장 on one row`);
          within1px(m.save.left - m.cancel.right, 8, `${where}: 8px between 취소 and 저장`);
          within1px(m.save.right, m.foot.right, `${where}: 저장 at the foot's right edge`);
          const beside = m.cancel.top < m.sum.bottom;
          if (beside) {
            expect(m.cancel.left, `${where}: 취소 8px clear of the total`).toBeGreaterThanOrEqual(Math.max(...m.words.map((w) => w.right)) + 8 - 1);
          } else {
            within1px(m.cancel.top - m.sum.bottom, 8, `${where}: the buttons 8px under the total`);
            within1px(m.cancel.left, m.foot.left, `${where}: under the total, the buttons from the foot's left edge`);
          }
          expect.soft((await layoutFaults(page)).filter((f) => /qe-cancel|qe-save|타 \(/.test(f)), where).toEqual([]);
          expect(await sideScroll(page), where).toBe(0);
          return beside;
        };
        const styled = async (what: string) => {
          for (const style of [WIDER, OTHER_TYPE]) {
            const added = await page.addStyleTag({ content: style });
            await check(`${what}, ${style === WIDER ? 'wider' : 'other fonts'}`);
            await added.evaluate((el) => el.remove());
          }
        };
        // The total CI drew too wide: +1 on hole 1, 모름 on hole 2.
        await openQuickEntry(page);
        await qeChip(page, '+1').click();
        await qeChip(page, '모름').click();
        await expect(page.locator('#qe-total')).toHaveText(/^\d+타 \(\+1\)$/);
        const beside = await check('+1');
        // With room, the buttons stay beside the total, as before.
        if (width >= 320 && !big) expect(beside, 'beside the total where there is room').toBe(true);
        await styled('+1');
        // The longest total: every hole at +7.
        await page.locator('#qe-cancel').click();
        await expect(page.locator('#quick')).toBeHidden();
        await openQuickEntry(page);
        for (let i = 0; i < 18; i++) await qeHole(page, '+7');
        await expect(page.locator('#qe-total')).toHaveText(/^\d+타 \(\+126\)$/);
        await check('every hole +7');
        await styled('every hole +7');
      });
    }
  });
}

/* ---------- v49: the round buttons say what they do ---------- */

test('the round buttons of the summary and of a past round say 공유, 저장 and 메일 under their circles, and 보관 stays as it was (v49)', async ({ page }) => {
  await useShare(page, 'text');
  await finishRound(page);
  await expect(page.locator('#summary .sum-actions .ra-lbl')).toHaveText(['공유', '저장', '메일']);
  await expect(page.locator('#sum-share')).toHaveAccessibleName('공유');
  await expect(page.locator('#sum-save')).toHaveAccessibleName('이미지 저장');
  await expect(page.locator('#sum-mail')).toHaveAccessibleName('이메일로 보내기');
  const keep = page.locator('#sum-archive');
  await expect(keep).toHaveText('지난 라운드에 보관');
  await expect(keep).toHaveClass(/primary/);
  expect((await keep.boundingBox())!.height).toBeCloseTo(52, 0);
  await keep.click();
  await pastItems(page).first().click();
  await expect(page.locator('#past .round-actions .ra-lbl')).toHaveText(['공유', '저장', '메일']);
  await expect(page.locator('#past-share')).toHaveAccessibleName('공유');
});

// The summary and a past round with the words under their round buttons, on the sizes v48 checks.
for (const [width, height] of [[360, 640], [320, 568], [277, 569], [195, 422]] as const) {
  test.describe(`round buttons on a ${width}×${height} screen (v49)`, () => {
    test.use({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

    for (const big of [false, true]) {
      test(`the summary and a past round fit with their round buttons' words${big ? ' in 큰 글씨' : ''}`, async ({ page }) => {
        await useShare(page, 'text');
        await page.goto('/');
        if (big) await bigText(page);
        await page.getByRole('button', { name: '이 코스로 시작' }).click();
        await expect(page.locator('#picker')).toBeHidden();
        await seed(page, { 0: { driver: 1, approach: 1, putts: 2 }, 1: { driver: 1, approach: 1, putts: 1 }, 2: { driver: 1, ob: 1, approach: 3, putts: 2 } }, 3);
        await showCard(page);
        await page.locator('#finish-round').click();
        await page.getByRole('button', { name: '그대로 마치기' }).click();
        await expect(page.locator('#summary')).toBeVisible();
        await settled(page);
        expect.soft(await layoutFaults(page), '요약').toEqual([]);
        await page.locator('#sum-archive').click();
        await pastItems(page).first().click();
        await expect(page.locator('#past')).toBeVisible();
        await settled(page);
        expect.soft(await layoutFaults(page), '지난 라운드 하나').toEqual([]);
        expect(await sideScroll(page)).toBe(0);
      });
    }
  });
}

/* ---------- v49: 넣기 within the thumb's reach, as wide as the screen, in 지난 라운드 and on the first screen ---------- */

/** A box's content edges: its own box less its padding. */
const contentOf = (page: Page, selector: string) => page.locator(selector).evaluate((el) => {
  const r = el.getBoundingClientRect();
  const s = getComputedStyle(el);
  return { left: r.left + parseFloat(s.paddingLeft), right: r.right - parseFloat(s.paddingRight) };
});

test('지난 라운드 has 지난 라운드 넣기 as a button as wide as its box, above the list, and it opens 넣기 (v49)', async ({ page }) => {
  await open(page);
  await seedHistory(page, [3, 5]);
  await showPast(page);
  const enter = page.locator('#hist-enter');
  await expect(enter).toBeVisible();
  await expect(enter).toHaveText('지난 라운드 넣기');
  // The top right's 넣기 stays too.
  await expect(page.locator('#hist-add')).toBeVisible();
  const box = (await enter.boundingBox())!;
  const inner = await contentOf(page, '#history');
  within1px(box.x, inner.left, 'from the box\'s left edge');
  within1px(box.x + box.width, inner.right, 'to its right edge');
  expect(box.height).toBeGreaterThanOrEqual(48);
  // First in the box (its heading is the view's own), above the trends and the rounds.
  const trends = (await page.locator('#history-trends').boundingBox())!;
  const list = (await page.locator('#history-list').boundingBox())!;
  expect(box.y + box.height).toBeLessThan(trends.y + 1);
  expect(box.y + box.height).toBeLessThan(list.y + 1);
  await enter.click();
  await expect(page.locator('#picker-title')).toHaveText('지난 라운드 넣기');
  await expect(page.locator('#picker-title')).not.toHaveAttribute('lang', /./);
  await page.getByRole('button', { name: '다음' }).click();
  await expect(page.locator('#quick')).toBeVisible();
});

test('the first screen offers 오늘 친 라운드 넣기 over 이 코스로 시작: 넣기 on the course chosen there, 38 taps for 18 holes, then 지난 라운드 (v49, v50)', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#picker')).toBeVisible();
  const enter = page.locator('#picker-enter');
  const start = page.locator('#picker-start');
  await expect(enter).toBeVisible();
  await expect(enter).toHaveText('라운드 넣기');
  await expect(enter).toHaveAccessibleName('지난 라운드 넣기');
  const e = (await enter.boundingBox())!;
  const s = (await start.boundingBox())!;
  // Beside 이 코스로 시작, 8px before it, one height, the two from the foot's left content edge to its right, both in the
  // lower half where a thumb reaches.
  within1px(e.y, s.y, 'one line');
  within1px(e.height, s.height, 'one height');
  within1px(s.x - (e.x + e.width), 8, '8px between');
  const inner = await contentOf(page, '.picker-foot');
  within1px(e.x, inner.left, 'from the left edge');
  within1px(s.x + s.width, inner.right, 'to the right edge');
  expect(e.height).toBeGreaterThanOrEqual(48);
  const viewport = page.viewportSize()!;
  expect(e.y).toBeGreaterThanOrEqual(viewport.height / 2);
  // 취소 in 넣기 comes back to the first screen.
  await enter.click();
  await expect(page.locator('#quick')).toBeVisible();
  await expect(page.locator('#quick .qe-head p')).toHaveText('에버리스 골프리조트 · 새별·레이크');
  await page.locator('#qe-cancel').click();
  await expect(page.locator('#quick')).toBeHidden();
  await expect(page.locator('#picker')).toBeVisible();
  // A round in 38 taps: this button, two chips a hole (v50, B1: its strokes, then its putts), 저장.
  let taps = 0;
  await enter.click();
  taps += 1;
  for (let i = 0; i < 18; i++) {
    await qeChip(page, '+1').click();
    await qeChip(page, '2').click();
    taps += 2;
  }
  await page.locator('#qe-save').click();
  taps += 1;
  expect(taps).toBe(38);
  await expect(page.locator('#quick')).toBeHidden();
  await expect(page.locator('#picker')).toBeHidden();
  await expect(page.locator('#hist-view')).toBeVisible();
  await expect(page.locator('#history-list li')).toHaveCount(1);
  await expect(page.locator('#history-list li').first()).toContainText('90타');
  await expect(page.locator('#now-continue')).toHaveText('코스 고르고 시작');
  // Starting a new round from the menu offers no such button: there is a round to replace.
  await menu(page, '새 라운드');
  await page.locator('#new-round').click();
  await expect(page.locator('#picker')).toBeVisible();
  await expect(enter).toBeHidden();
});

// The two buttons on the sizes v48 checks, with 큰 글씨 on and off.
for (const [width, height, zoom] of [[360, 640, 1], [320, 568, 1], [277, 569, 1.3], [195, 422, 2]] as const) {
  test.describe(`넣기's ways in on a ${width}×${height} screen (v49)`, () => {
    test.use({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    const least = Math.floor(48 / zoom);

    for (const big of [false, true]) {
      test(`the first screen and 지난 라운드 fit their 넣기 buttons${big ? ' in 큰 글씨' : ''}`, async ({ page }) => {
        await page.goto('/');
        if (big) await bigText(page);
        await expect(page.locator('#picker')).toBeVisible();
        await settled(page);
        // Under 340px the whole screen (v48's check). From 340px a list row's second line ends in "…" by design (v23),
        // so there the new button itself: whole words, on the screen, clear of 이 코스로 시작.
        if (width < 340) expect.soft(await layoutFaults(page), '코스 선택').toEqual([]);
        const foot = await page.evaluate(() => {
          const enter = document.getElementById('picker-enter')!;
          const e = enter.getBoundingClientRect();
          const s = document.getElementById('picker-start')!.getBoundingClientRect();
          return { cut: enter.scrollWidth - enter.clientWidth, left: e.left, right: e.right, bottom: e.bottom, top: s.top, start: s.left, vw: document.documentElement.clientWidth };
        });
        expect(foot.cut, '오늘 친 라운드 넣기 whole').toBeLessThanOrEqual(1);
        expect(foot.left).toBeGreaterThanOrEqual(0);
        expect(foot.right).toBeLessThanOrEqual(foot.vw);
        // Beside 이 코스로 시작 where both fit, above it where they do not; never on it.
        expect(foot.bottom <= foot.top + 0.5 || foot.right <= foot.start + 0.5, 'clear of 이 코스로 시작').toBe(true);
        expect((await page.locator('#picker-enter').boundingBox())!.height).toBeGreaterThanOrEqual(least);
        await page.getByRole('button', { name: '이 코스로 시작' }).click();
        await expect(page.locator('#picker')).toBeHidden();
        await seedHistory(page, [10, 12]);
        await showPast(page);
        await settled(page);
        expect.soft(await layoutFaults(page), '지난 라운드').toEqual([]);
        expect((await page.locator('#hist-enter').boundingBox())!.height).toBeGreaterThanOrEqual(least);
        expect(await sideScroll(page)).toBe(0);
      });
    }
  });
}

/* ---------- v50: a kept round fixed, and one removed brought back ---------- */

/** The kept rounds as stored, by id and keeping time, in their stored order. */
const storedIds = (page: Page) => page.evaluate((key) => (JSON.parse(localStorage.getItem(key) ?? '[]') as { id: string; endedAt: number }[]).map((e) => `${e.id}@${e.endedAt}`), HISTORY_KEY);

test('a round removed from 지난 라운드 comes back with 되돌리기, as it was, until another change or a reload (v50)', async ({ page }) => {
  await open(page);
  await seedHistory(page, [3, 5]);
  await showPast(page);
  await expect(pastItems(page)).toHaveCount(2);
  const before = await storedIds(page);
  const shownIds = () => pastItems(page).evaluateAll((list) => list.map((el) => (el as HTMLElement).dataset.id));
  const order = await shownIds();
  const undo = page.locator('#history-undo');
  await expect(undo).toBeHidden();
  // The newest first: 10월 2일.
  await pastItems(page).first().click();
  const asked = accept(page);
  await page.locator('#past-delete').click();
  expect(await asked).toMatch(/지울까요\? 지운 바로 뒤에는 되돌릴 수 있어요\.$/);
  await expect(page.locator('#past')).toBeHidden();
  await expect(pastItems(page)).toHaveCount(1);
  await expect(page.locator('#history-status')).toHaveText('2026년 10월 2일 라운드를 지웠어요.');
  // The round's button is gone, so the focus goes to 되돌리기, beside what was said.
  await expect(undo).toHaveText('되돌리기');
  await expect(undo).toBeFocused();
  // Once 홈 has faded with the page scrolled to 되돌리기 (v39).
  await settled(page);
  expect(await layoutFaults(page)).toEqual([]);
  const b = (await undo.boundingBox())!;
  expect(Math.min(b.width, b.height), '되돌리기 big enough').toBeGreaterThanOrEqual(44);
  await undo.click();
  await expect(pastItems(page)).toHaveCount(2);
  expect(await shownIds()).toEqual(order);
  expect(await storedIds(page)).toEqual(before);
  await expect(page.locator('#history-status')).toHaveText('2026년 10월 2일 라운드를 되돌렸어요.');
  await expect(undo).toBeHidden();
  await expect(pastItems(page).first()).toBeFocused();

  // Two removed: only the last comes back.
  for (let i = 0; i < 2; i++) {
    await pastItems(page).first().click();
    const again = accept(page);
    await page.locator('#past-delete').click();
    await again;
    await expect(pastItems(page)).toHaveCount(1 - i);
  }
  await undo.click();
  await expect(pastItems(page)).toHaveCount(1);
  await expect(pastItems(page).first()).toHaveAttribute('data-id', 'seed-0');
  await expect(undo).toBeHidden();

  // Kept in memory only: a reload ends the chance.
  await pastItems(page).first().click();
  const last = accept(page);
  await page.locator('#past-delete').click();
  await last;
  await expect(undo).toBeVisible();
  await page.reload();
  await showPast(page);
  await expect(pastItems(page)).toHaveCount(0);
  await expect(undo).toBeHidden();
});

/** 에버리스's pars (a par 72), and the course an entered round names. */
const PARS_72 = [4, 4, 5, 3, 4, 4, 3, 5, 4, 4, 3, 4, 4, 5, 5, 3, 4, 4];
const EVERIS = { id: 'everis', name: '에버리스 골프리조트', front: '새별', back: '레이크' };

/** Puts one round entered with 넣기 (strokes only, v44) on `date` into the history: strokes per hole, 0 for one left empty. */
async function seedEntered(page: Page, date: string, strokes: number[], putts: number[] = strokes.map(() => 0)) {
  await page.evaluate(([key, d, list, given, pars, course]) => {
    // v50 (B1): a hole's putts in its putts count, the strokes before them in approach; 0 is none entered.
    const holes = list.map((n, i) => ({ par: pars[i], driver: 0, approach: n - given[i], putts: given[i], ob: 0, hazard: 0, mulligan: 0, bunker: 0 }));
    const round = { version: 1, date: d, current: holes.length - 1, holes, course, closed: true, entered: true };
    localStorage.setItem(key, JSON.stringify([{ id: 'entered-1', endedAt: Date.parse(`${d}T18:00:00`), round }]));
  }, [HISTORY_KEY, date, strokes, putts, PARS_72, EVERIS] as const);
  await page.reload();
}

/** The strokes kept per hole for the first stored round. */
const storedStrokes = (page: Page) => page.evaluate((key) => (JSON.parse(localStorage.getItem(key)!) as { round: { holes: { approach: number }[] } }[])[0].round.holes.map((x) => x.approach), HISTORY_KEY);

test('an entered round opens again in 넣기 from the hole tapped, holes left empty as 모름, and is fixed in its place (v50)', async ({ page }) => {
  await open(page);
  // Par everywhere but hole 3 (par 5) in 7 and hole 7 (par 3) left empty: 71 on the 69 of the holes entered.
  await seedEntered(page, '2026-10-05', PARS_72.map((p, i) => (i === 2 ? p + 2 : i === 6 ? 0 : p)));
  await showPast(page);
  const stored = await storedIds(page);
  await pastItems(page).first().click();
  const past = page.locator('#past');
  await expect(past).toBeVisible();
  const cell = (n: number) => past.locator(`#past-scorecard button[data-hole="${n - 1}"]`);
  await expect(past.locator('#past-scorecard button[data-hole]')).toHaveCount(18);
  await expect(cell(3)).toHaveAccessibleName(/^3번 홀 고치기, Par 5, 7타/);
  await expect(cell(7)).toHaveAccessibleName('7번 홀 고치기, Par 3, 기록 없음');
  // Under the tables, where 스코어카드 says what its columns do.
  await expect(page.locator('#past-tip')).toHaveText('홀 칸을 누르면 넣기 화면에서 고칠 수 있어요.');

  await cell(3).click();
  const quick = page.locator('#quick');
  await expect(quick).toBeVisible();
  await expect(page.locator('#qe-title')).toHaveText('넣은 기록 고치기');
  await expect(page.locator('#qe-date')).toHaveValue('2026-10-05');
  await expect(page.locator('#qe-guide')).toHaveText("고칠 홀 칸을 누르고 칩을 고르세요. 퍼트만 고치려면 '퍼트'. 넣은 기록은 타수와 퍼트만 남아요.");
  await expect(qeCell(page, 3)).toHaveAttribute('aria-pressed', 'true');
  await expect(qeCell(page, 7)).toHaveClass(/unknown/);
  await expect(qeProgress(page)).toHaveText('18/18');
  await expect(page.locator('#quick .qe-cell.empty')).toHaveCount(0);
  await expect(page.locator('#qe-total')).toHaveText('71타 (+2)');
  // The round itself is not another one kept on that day.
  await expect(page.locator('#qe-dup')).toBeHidden();
  // Every hole is decided, so a chip fixes the hole tapped and the pick stays on it.
  await qeChip(page, '파').click();
  await expect(qeCell(page, 3)).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#qe-total')).toHaveText('69타 (E)');
  await qeCell(page, 7).click();
  await qeChip(page, '+1').click();
  // v50 (B1): a hole given strokes takes its putts next; until then it is not in.
  await expect(qeProgress(page)).toHaveText('17/18');
  await qeChip(page, '모름').click();
  await expect(qeProgress(page)).toHaveText('18/18');
  await expect(page.locator('#qe-total')).toHaveText('73타 (+1)');
  await page.locator('#qe-save').click();
  // No cell left not pressed, so nothing to ask.
  await expect(page.locator('#qe-ask')).toBeHidden();
  await expect(quick).toBeHidden();

  // The same round in its place: one round, its id and keeping time; the window shows it fixed, the focus back on hole 3.
  await expect(past).toBeVisible();
  await expect(page.locator('#past-status')).toHaveText('넣은 기록을 고쳤어요.');
  await expect(cell(3)).toBeFocused();
  await expect(past.locator('.ct-col .c-score').nth(2)).toHaveText('5');
  await expect(past.locator('.ct-col .c-score').nth(6)).toHaveText('4');
  expect(await storedIds(page)).toEqual(stored);
  expect(await storedStrokes(page)).toEqual(PARS_72.map((p, i) => (i === 6 ? p + 1 : p)));
  await expect(pastItems(page)).toHaveCount(1);
  await expect(pastItems(page).first()).toContainText('73타');

  // 취소 changes nothing.
  await cell(1).click();
  await qeChip(page, '+3').click();
  await page.locator('#qe-cancel').click();
  await expect(quick).toBeHidden();
  await expect(past.locator('.ct-col .c-score').first()).toHaveText('4');
  expect(await storedStrokes(page)).toEqual(PARS_72.map((p, i) => (i === 6 ? p + 1 : p)));
});

test('an entered round fixed to nothing entered, every hole 모름, cannot be kept (v50)', async ({ page }) => {
  await open(page);
  await seedEntered(page, '2026-10-05', PARS_72.map((p, i) => (i < 2 ? p : 0)));
  await showPast(page);
  await pastItems(page).first().click();
  await page.locator('#past-scorecard button[data-hole="0"]').click();
  await expect(page.locator('#quick')).toBeVisible();
  await qeChip(page, '모름').click();
  await qeCell(page, 2).click();
  await qeChip(page, '모름').click();
  await expect(page.locator('#qe-save')).toBeDisabled();
  await expect(page.locator('#qe-none')).toHaveText('타수를 넣은 홀이 하나는 있어야 저장할 수 있어요.');
  await page.locator('#qe-cancel').click();
  expect(await storedStrokes(page)).toEqual(PARS_72.map((p, i) => (i < 2 ? p : 0)));
});

type SeedHole = { par?: number; driver?: number; approach?: number; putts?: number; ob?: number; hazard?: number; mulligan?: number; bunker?: number; short?: number; tags?: Record<string, unknown> };

/**
 * Puts one round recorded hole by hole on `date` into the history: the first `played` holes par 4s in 4 (a drive, an
 * approach, two putts), the rest blank, with the holes in `holes` (by number) changed as given.
 */
async function seedRecorded(page: Page, date: string, holes: Record<number, SeedHole>, { played = 18, current = 17 } = {}) {
  await page.evaluate(([key, d, given, n, cur]) => {
    const blank = { par: 4, driver: 0, approach: 0, putts: 0, ob: 0, hazard: 0, mulligan: 0, bunker: 0 };
    const list = Array.from({ length: 18 }, (_, i) => ({ ...blank, ...(i < n ? { driver: 1, approach: 1, putts: 2 } : {}), ...(given[i + 1] ?? {}) }));
    localStorage.setItem(key, JSON.stringify([{ id: 'kept-1', endedAt: Date.parse(`${d}T18:00:00`), round: { version: 1, date: d, current: cur, holes: list } }]));
  }, [HISTORY_KEY, date, holes, played, current] as const);
  await page.reload();
}

/** The first stored round, and one of its holes by number. */
const storedRound = (page: Page) => page.evaluate((key) => (JSON.parse(localStorage.getItem(key)!) as { round: { closed?: boolean; holes: Record<string, unknown>[] } }[])[0].round, HISTORY_KEY);
const storedHole = async (page: Page, n: number) => (await storedRound(page)).holes[n - 1];

test('a recorded round’s hole opens a sheet of its own: its par, 기록’s capsules, the penalties and mulligans, kept in place on 완료 (v50)', async ({ page }) => {
  await open(page);
  // Par 4s in 4, but hole 1 a bogey with its last putt tagged, hole 2 a par 3 in 3, hole 3 a par 5 split in 상세.
  await seedRecorded(page, '2026-10-03', {
    1: { approach: 2, tags: { putts: [null, 'in'] } },
    2: { par: 3, approach: 0 },
    3: { par: 5, approach: 2, short: 1, putts: 1 },
  });
  await showPast(page);
  const stored = await storedIds(page);
  await pastItems(page).first().click();
  const past = page.locator('#past');
  const cell = (n: number) => past.locator(`#past-scorecard button[data-hole="${n - 1}"]`);
  await expect(past.locator('#past-scorecard button[data-hole]')).toHaveCount(18);
  await expect(page.locator('#past-tip')).toHaveText('홀 칸을 누르면 그 홀을 고칠 수 있어요.');
  await expect(cell(1)).toHaveAccessibleName(/^1번 홀 고치기, Par 4, 5타 .+, 퍼트 2$/);

  await cell(1).click();
  const fix = page.locator('#fix');
  await expect(fix).toBeVisible();
  await expect(page.locator('#fix-title')).toHaveText('1번 홀 고치기');
  await expect(page.locator('#fix-where')).toHaveText('10월 3일 · 에버리스 골프리조트 새별·레이크');
  await expect(fix.locator('.fix-par button')).toHaveText(['3', '4', '5']);
  await expect(fix.locator('.fix-par [aria-pressed="true"]')).toHaveText('4');
  await expect(fix.locator('.fix-name')).toHaveText(['드라이버', '그린까지', '퍼터']);
  await expect(fix.locator('.fix-club .count')).toHaveText(['1', '2', '2']);
  await expect(fix.locator('.fix-pen b')).toHaveText(['OB', '벙커', '해저드', '멀리건']);
  await expect(fix.locator('.fix-pen output')).toHaveText(['0', '0', '0', '0']);
  await expect(page.locator('#fix-total')).toHaveText('5타 (+1)');
  await fix.getByRole('button', { name: '퍼터 하나 빼기' }).click();
  await expect(fix.locator('.fix-club .count').nth(2)).toHaveText('1');
  await expect(page.locator('#fix-total')).toHaveText('4타 (E)');
  await fix.getByRole('button', { name: 'OB 하나 더하기' }).click();
  await expect(fix.locator('.fix-pen output').first()).toHaveText('1');
  await expect(page.locator('#fix-total')).toHaveText('5타 (+1)');
  // Nothing is kept before 완료.
  expect(await storedHole(page, 1)).toMatchObject({ putts: 2, ob: 0 });
  await page.locator('#fix-done').click();
  await expect(fix).toBeHidden();

  // In its place under its id and keeping time; the window drawn again, the focus back on the hole, a line saying so.
  await expect(page.locator('#past-status')).toHaveText('1번 홀을 고쳤어요.');
  await expect(cell(1)).toBeFocused();
  await expect(past.locator('.ct-col .c-score').first()).toHaveText('5');
  await expect(past.locator('.ct-col .c-putt').first()).toHaveText('1');
  expect(await storedIds(page)).toEqual(stored);
  const first = await storedHole(page, 1);
  expect(first).toMatchObject({ par: 4, driver: 1, approach: 2, putts: 1, ob: 1 });
  // The putt taken off went with its tag, as on 기록.
  expect((first.tags as { putts?: unknown } | undefined)?.putts).toBeUndefined();
  await expect(pastItems(page).first()).toHaveAttribute('aria-label', /OB 1/);

  // A par 3's tee shot reads 티샷; 취소 keeps nothing.
  await cell(2).click();
  await expect(fix.locator('.fix-name').first()).toHaveText('티샷');
  await fix.getByRole('button', { name: '퍼터 하나 더하기' }).click();
  await page.locator('#fix-cancel').click();
  await expect(fix).toBeHidden();
  expect(await storedHole(page, 2)).toMatchObject({ par: 3, putts: 2 });

  // A hole split in 상세 shows 세컨 and 어프로치, and its par can change.
  await cell(3).click();
  await expect(fix.locator('.fix-name')).toHaveText(['드라이버', '세컨', '어프로치', '퍼터']);
  await expect(fix.locator('.fix-club .count')).toHaveText(['1', '1', '1', '1']);
  await fix.getByRole('button', { name: '어프로치 하나 빼기' }).click();
  await expect(fix.locator('.fix-club .count')).toHaveText(['1', '1', '0', '1']);
  await fix.locator('.fix-par button', { hasText: '4' }).click();
  await expect(fix.locator('.fix-par [aria-pressed="true"]')).toHaveText('4');
  await expect(page.locator('#fix-total')).toHaveText('3타 (-1)');
  await page.locator('#fix-done').click();
  await expect(page.locator('#past-status')).toHaveText('3번 홀을 고쳤어요.');
  expect(await storedHole(page, 3)).toMatchObject({ par: 4, driver: 1, approach: 1, short: 0, putts: 1 });
});

test('fixing the hole a round stopped on counts it even without a putt, and no fix may leave nothing finished (v50)', async ({ page }) => {
  await open(page);
  // Holes 1 and 2 in 4; hole 3 started with a drive, no putt yet, and left there: not counted.
  await seedRecorded(page, '2026-10-04', { 3: { driver: 1 } }, { played: 2, current: 2 });
  await showPast(page);
  await pastItems(page).first().click();
  const past = page.locator('#past');
  const fix = page.locator('#fix');
  await expect(past.locator('#past-scorecard button[data-hole="2"]')).toHaveAccessibleName('3번 홀 고치기, Par 4, 기록 없음');
  await past.locator('#past-scorecard button[data-hole="2"]').click();
  await expect(fix.locator('.fix-club .count')).toHaveText(['1', '0', '0']);
  await fix.getByRole('button', { name: '그린까지 하나 더하기' }).click();
  await page.locator('#fix-done').click();
  await expect(fix).toBeHidden();
  // A chip-in now: counted as after 라운드 마치기.
  await expect(past.locator('.ct-col .c-score').nth(2)).toHaveText('2');
  expect(await storedRound(page)).toMatchObject({ closed: true });

  // A round with one hole finished: taking every stroke off it waits, saying why.
  await page.keyboard.press('Escape');
  await seedRecorded(page, '2026-10-04', {}, { played: 1, current: 1 });
  await showPast(page);
  await pastItems(page).first().click();
  await past.locator('#past-scorecard button[data-hole="0"]').click();
  for (const name of ['드라이버', '그린까지', '퍼터', '퍼터']) await fix.getByRole('button', { name: `${name} 하나 빼기` }).click();
  await expect(fix.getByRole('button', { name: '퍼터 하나 빼기' })).toBeDisabled();
  await expect(page.locator('#fix-done')).toBeDisabled();
  await expect(page.locator('#fix-none')).toHaveText('끝낸 홀이 하나는 있어야 저장할 수 있어요.');
  await page.locator('#fix-cancel').click();
  expect(await storedHole(page, 1)).toMatchObject({ driver: 1, approach: 1, putts: 2 });
});

test('a fixed hole reaches all that is made from the round: its text, its image, the CSV of all rounds and the backup file (v50)', async ({ page }, testInfo) => {
  await useShare(page, 'text');
  await open(page);
  await seedRecorded(page, '2026-10-03', { 1: { approach: 2 } });
  await showPast(page);
  await pastItems(page).first().click();
  const past = page.locator('#past');
  const image = async (name: string) => {
    await expect(past.locator('.round-actions')).toHaveAttribute('data-state', 'ready');
    const [download] = await Promise.all([page.waitForEvent('download'), past.locator('#past-save').click()]);
    const file = testInfo.outputPath(name);
    await download.saveAs(file);
    return readFileSync(file);
  };
  const before = await image('before.png');
  await past.locator('#past-scorecard button[data-hole="0"]').click();
  await page.locator('#fix').getByRole('button', { name: '퍼터 하나 빼기' }).click();
  await page.locator('#fix-done').click();
  await expect(page.locator('#past-status')).toHaveText('1번 홀을 고쳤어요.');
  await past.locator('#past-share').click();
  await expect.poll(async () => (await sharedData(page)).length).toBe(1);
  expect((await sharedData(page))[0].text).toContain('1번 Par4: 4타 (E) 드1 그2 퍼1');
  // The image is drawn again from the fixed round.
  expect((await image('after.png')).equals(before)).toBe(false);
  await page.keyboard.press('Escape');
  await showBackup(page);
  const [csv] = await Promise.all([page.waitForEvent('download'), page.locator('#backup-csv').click()]);
  const csvFile = testInfo.outputPath('all.csv');
  await csv.saveAs(csvFile);
  const rows = readFileSync(csvFile).subarray(3).toString('utf8').split('\r\n');
  expect(rows[1]).toBe('2026-10-03,에버리스 골프리조트,새별,레이크,1,4,4,1,0,0,');
  const [backup] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: '백업 파일 저장' }).click()]);
  const backupFile = testInfo.outputPath('backup.json');
  await backup.saveAs(backupFile);
  const saved = JSON.parse(readFileSync(backupFile, 'utf8'));
  expect(saved.history).toHaveLength(1);
  expect(saved.history[0]).toMatchObject({ id: 'kept-1', round: { date: '2026-10-03' } });
  expect(saved.history[0].round.holes[0]).toMatchObject({ driver: 1, approach: 2, putts: 1 });
});

/**
 * The hole sheet's parts, as drawn: the content edges, the capsules with their names and halves, the par chips, each
 * penalty row's name and stepper, and the foot.
 */
const fixParts = (page: Page) => page.locator('#fix').evaluate((d) => {
  const box = (el: Element) => (({ left, top, right, bottom, width, height }) => ({ left, top, right, bottom, width, height }))(el.getBoundingClientRect());
  const all = (sel: string) => [...d.querySelectorAll(sel)].map(box);
  const s = getComputedStyle(d);
  const r = d.getBoundingClientRect();
  return {
    inner: { left: r.left + parseFloat(s.paddingLeft), right: r.right - parseFloat(s.paddingRight) },
    pills: all('.fix-club .pill'),
    names: all('.fix-name'),
    halves: [...d.querySelectorAll('.fix-club .pill')].map((p) => [box(p.querySelector('.plus')!), box(p.querySelector('.minus')!)]),
    pars: all('.fix-par button'),
    pens: [...d.querySelectorAll('.fix-pen')].map((row) => {
      const [minus, plus] = row.querySelectorAll('.step-sm');
      return { name: box(row.querySelector('.fix-pen-t')!), minus: box(minus), count: box(row.querySelector('output')!), plus: box(plus) };
    }),
    total: box(d.querySelector('#fix-total')!),
    cancel: box(d.querySelector('#fix-cancel')!),
    done: box(d.querySelector('#fix-done')!),
  };
});

// v50: the hole sheet on the sizes v48 checks (360 and 320px phones, 130% = 277×569, 200% = 195×422), 큰 글씨 off and on,
// and with wider letters and other fonts as on Linux and Android: nothing runs off, lies on another or is cut short; the
// capsules one size, on one line (two to a row under 340px, an odd last one centred), each name over its capsule's
// middle; the par chips one size at the right edge; every penalty row arranged alike, its −, count and + on one line;
// the foot as 넣기's, 완료 at the right edge.
for (const [width, height, zoom] of [[360, 640, 1], [320, 568, 1], [277, 569, 1.3], [195, 422, 2]] as const) {
  test.describe(`a kept hole's 고치기 sheet on a ${width}×${height} screen (v50)`, () => {
    // Only to add the widening styles: the page's own CSP blocks injected styles.
    test.use({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, bypassCSP: true });
    const least = Math.floor(48 / zoom);

    for (const big of [false, true]) {
      test(`fits and lines up${big ? ' in 큰 글씨' : ''}, in other fonts too`, async ({ page }) => {
        await page.goto('/');
        if (big) await bigText(page);
        await page.getByRole('button', { name: '이 코스로 시작' }).click();
        await expect(page.locator('#picker')).toBeHidden();
        await seedRecorded(page, '2026-10-03', { 1: { approach: 2, ob: 1 }, 3: { par: 5, approach: 2, short: 1, putts: 1 } });
        await showPast(page);
        await pastItems(page).first().click();
        const fix = page.locator('#fix');
        // Three capsules, then four on a hole split in 상세.
        for (const hole of [1, 3]) {
          await page.locator(`#past-scorecard button[data-hole="${hole - 1}"]`).click();
          await expect(fix).toBeVisible();
          for (const style of [null, WIDER, OTHER_TYPE]) {
            const added = style ? await page.addStyleTag({ content: style }) : null;
            const where = `hole ${hole}${style === WIDER ? ', wider' : style ? ', other fonts' : ''}`;
            for (const end of ['top', 'bottom'] as const) {
              await fix.evaluate((d, e) => { d.scrollTop = e === 'top' ? 0 : d.scrollHeight; }, end);
              await settled(page);
              expect.soft(await layoutFaults(page, '#fix'), `${where}, ${end}`).toEqual([]);
            }
            const m = await fixParts(page);
            // The capsules: one size; one row from 340px, else two to a row with an odd last one centred.
            for (const p of m.pills) {
              within1px(p.width, m.pills[0].width, `${where}: capsules one width`);
              within1px(p.height, m.pills[0].height, `${where}: capsules one height`);
            }
            const perRow = width >= 340 ? m.pills.length : 2;
            m.pills.forEach((p, i) => within1px(p.top, m.pills[i - (i % perRow)].top, `${where}: capsule ${i + 1} on its row`));
            if (perRow === 2 && m.pills.length % 2) within1px((m.pills.at(-1)!.left + m.pills.at(-1)!.right) / 2, (m.inner.left + m.inner.right) / 2, `${where}: the odd last capsule centred`);
            m.names.forEach((n, i) => within1px((n.left + n.right) / 2, (m.pills[i].left + m.pills[i].right) / 2, `${where}: name ${i + 1} over its capsule`));
            for (const [plus, minus] of m.halves) {
              within1px(plus.height, minus.height, `${where}: the halves one height`);
              expect(Math.min(plus.height, plus.width), `${where}: a half big enough`).toBeGreaterThanOrEqual(least);
            }
            // The par chips: one size, the last at the right edge.
            for (const c of m.pars) {
              within1px(c.width, m.pars[0].width, `${where}: par chips one width`);
              expect(Math.min(c.width, c.height), `${where}: a par chip big enough`).toBeGreaterThanOrEqual(Math.min(least, 36));
            }
            within1px(m.pars.at(-1)!.right, m.inner.right, `${where}: the par chips at the right edge`);
            // Every penalty row alike: the stepper beside the name at the right edge, or under it from the left edge.
            const beside = m.pens.map((p) => p.minus.top < p.name.bottom);
            expect(new Set(beside).size, `${where}: every penalty row arranged alike`).toBe(1);
            for (const p of m.pens) {
              const mid = (b: { top: number; bottom: number }) => (b.top + b.bottom) / 2;
              within1px(mid(p.count), mid(p.minus), `${where}: count on the stepper's line`);
              within1px(mid(p.plus), mid(p.minus), `${where}: + on the stepper's line`);
              expect(Math.min(p.minus.width, p.minus.height), `${where}: a stepper button big enough`).toBeGreaterThanOrEqual(least);
              if (beside[0]) within1px(p.plus.right, m.inner.right, `${where}: the stepper at the right edge`);
              else within1px(p.minus.left, m.inner.left, `${where}: the stepper from the left edge`);
            }
            // The foot: 취소 and 완료 on one row, 8px apart, 완료 at the right edge, the score clear of both.
            within1px(m.cancel.top, m.done.top, `${where}: 취소 and 완료 on one row`);
            within1px(m.done.left - m.cancel.right, 8, `${where}: 8px between 취소 and 완료`);
            within1px(m.done.right, m.inner.right, `${where}: 완료 at the right edge`);
            for (const b of [m.cancel, m.done]) {
              const meets = Math.min(m.total.right, b.right) - Math.max(m.total.left, b.left) > 0.5 && Math.min(m.total.bottom, b.bottom) - Math.max(m.total.top, b.top) > 0.5;
              expect(meets, `${where}: the score clear of the buttons`).toBe(false);
            }
            expect(await sideScroll(page), where).toBe(0);
            await added?.evaluate((el) => el.remove());
          }
          await page.locator('#fix-cancel').click();
          await expect(fix).toBeHidden();
        }
      });
    }
  });
}

/** The putts kept per hole for the first stored round, and its strokes (the strokes before the putts and the putts). */
const storedPutts = (page: Page) => page.evaluate((key) => (JSON.parse(localStorage.getItem(key)!) as { round: { holes: { putts: number }[] } }[])[0].round.holes.map((x) => x.putts), HISTORY_KEY);
const storedTotals = (page: Page) => page.evaluate((key) => (JSON.parse(localStorage.getItem(key)!) as { round: { holes: { approach: number; putts: number }[] } }[])[0].round.holes.map((x) => x.approach + x.putts), HISTORY_KEY);

test('an entered round with putts shows them in its window, opens in 넣기 with them, and 퍼트 fixes a hole\'s putts alone (v50)', async ({ page }) => {
  await open(page);
  // Par everywhere; two putts on the front nine, none entered on the back nine.
  await seedEntered(page, '2026-10-06', PARS_72, PARS_72.map((_, i) => (i < 9 ? 2 : 0)));
  await showPast(page);
  const item = pastItems(page).first();
  await expect(item).toContainText('18홀, 넣은 기록');
  await item.click();
  const past = page.locator('#past');
  await expect(past.locator('.ct-col .c-putt')).toHaveText([...Array<string>(9).fill('2'), ...Array<string>(9).fill('–')]);
  await expect(past.locator('.ct-sum .c-putt')).toHaveText(['18', '–']);
  await expect(past.locator('#past-scorecard button[data-hole="0"]')).toHaveAccessibleName(/, 퍼트 2$/);
  await expect(past.locator('#past-scorecard button[data-hole="9"]')).not.toHaveAccessibleName(/퍼트/);

  await past.locator('#past-scorecard button[data-hole="0"]').click();
  await expect(page.locator('#quick')).toBeVisible();
  await expect(qeCell(page, 1).locator('.qe-p')).toHaveText('2');
  await expect(qeCell(page, 10).locator('.qe-p')).toHaveText('–');
  await expect(qeProgress(page)).toHaveText('18/18');
  // 퍼트 on hole 1: its putts alone, the two given marked; one putt instead.
  await page.locator('#qe-to-putts').click();
  await expect(qeChip(page, '2')).toHaveAttribute('aria-pressed', 'true');
  await qeChip(page, '1').click();
  await expect(qeCell(page, 1).locator('.qe-p')).toHaveText('1');
  await expect(qeCell(page, 1).locator('b')).toHaveText(String(PARS_72[0]));
  // Hole 10's putts, none entered so far.
  await qeCell(page, 10).click();
  await page.locator('#qe-to-putts').click();
  await expect(qeChip(page, '모름')).toHaveAttribute('aria-pressed', 'true');
  await qeChip(page, '2').click();
  await expect(qeCell(page, 10).locator('.qe-p')).toHaveText('2');
  await page.locator('#qe-save').click();
  await expect(page.locator('#quick')).toBeHidden();
  await expect(page.locator('#past-status')).toHaveText('넣은 기록을 고쳤어요.');
  expect(await storedPutts(page)).toEqual(PARS_72.map((_, i) => (i === 0 ? 1 : i < 9 ? 2 : i === 9 ? 2 : 0)));
  expect(await storedTotals(page)).toEqual(PARS_72);
  await expect(past.locator('.ct-col .c-putt').nth(0)).toHaveText('1');
  await expect(past.locator('.ct-col .c-putt').nth(9)).toHaveText('2');
});

// v50 (B1): 넣기's putts step on the sizes v48 checks, 큰 글씨 off and on, with wider letters and other fonts: the putts
// chips take the strokes chips' place in the same height, so nothing under them moves; they are one size, at least
// 48px ÷ the zoom, from the cells' left edge to their right; the step line keeps 타수 and 퍼트 big enough at the right
// edge, or under the hole's name from the left; and nothing runs off, lies on another or is cut short.
for (const [width, height, zoom] of [[360, 640, 1], [320, 568, 1], [277, 569, 1.3], [195, 422, 2]] as const) {
  test.describe(`넣기's putts step on a ${width}×${height} screen (v50)`, () => {
    // Only to add the widening styles: the page's own CSP blocks injected styles.
    test.use({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, bypassCSP: true });
    const least = Math.floor(48 / zoom);

    for (const big of [false, true]) {
      test(`the putts chips and the step line fit and line up${big ? ' in 큰 글씨' : ''}, in other fonts too`, async ({ page }) => {
        await page.goto('/');
        if (big) await bigText(page);
        await page.getByRole('button', { name: '이 코스로 시작' }).click();
        await expect(page.locator('#picker')).toBeHidden();
        await openQuickEntry(page);
        const box = (sel: string) => page.locator(sel).evaluate((el) => (({ left, top, right, bottom, width, height }) => ({ left, top, right, bottom, width, height }))(el.getBoundingClientRect()));
        // Hole 1 with its putts, so a cell shows its 2; then hole 2 in 5 strokes, its putts next.
        await qeChip(page, '+1').click();
        await qeChip(page, '2').click();
        await expect(qeCell(page, 1).locator('.qe-p')).toHaveText('2');
        const strokesChips = await box('#quick .qe-chips:not(.qe-putts)');
        await qeChip(page, '+1').click();
        await expect(page.locator('#quick .qe-putts')).toBeVisible();
        for (const style of [null, WIDER, OTHER_TYPE]) {
          const added = style ? await page.addStyleTag({ content: style }) : null;
          const where = style === WIDER ? 'wider' : style ? 'other fonts' : 'as drawn';
          for (const end of ['top', 'bottom'] as const) {
            await page.locator('#quick').evaluate((d, e) => { d.scrollTop = e === 'top' ? 0 : d.scrollHeight; }, end);
            await settled(page);
            expect.soft(await layoutFaults(page, '#quick'), `${where}, ${end}`).toEqual([]);
          }
          await page.locator('#quick').evaluate((d) => { d.scrollTop = 0; });
          if (!style) within1px((await box('#quick .qe-putts')).height, strokesChips.height, `${where}: the putts chips as tall as the strokes chips`);
          const chips = await page.locator('#quick .qe-pchip').evaluateAll((list) => list.map((el) => { const b = el.getBoundingClientRect(); return { left: b.left, right: b.right, top: b.top, width: b.width, height: b.height }; }));
          const cells = await page.locator('#quick .qe-cell').evaluateAll((list) => list.map((el) => { const b = el.getBoundingClientRect(); return { left: b.left, right: b.right }; }));
          expect(chips).toHaveLength(6);
          for (const c of chips) {
            within1px(c.width, chips[0].width, `${where}: putts chips one width`);
            within1px(c.height, chips[0].height, `${where}: putts chips one height`);
            expect(Math.min(c.width, c.height), `${where}: a putts chip big enough`).toBeGreaterThanOrEqual(least);
          }
          expect(new Set(chips.map((c) => Math.round(c.top))).size, `${where}: rows`).toBe(width >= 350 ? 2 : 3);
          within1px(Math.min(...chips.map((c) => c.left)), Math.min(...cells.map((c) => c.left)), `${where}: the putts chips from the cells' left edge`);
          within1px(Math.max(...chips.map((c) => c.right)), Math.max(...cells.map((c) => c.right)), `${where}: the putts chips to the cells' right edge`);
          // The step line: 타수 and 퍼트 big enough, at the right edge beside the hole's name or from the left under it.
          const at = await box('#qe-at');
          const toS = await box('#qe-to-strokes');
          const toP = await box('#qe-to-putts');
          for (const b of [toS, toP]) expect(Math.min(b.width, b.height), `${where}: 타수 and 퍼트 big enough`).toBeGreaterThanOrEqual(Math.min(least, 44));
          within1px(toS.top, toP.top, `${where}: 타수 and 퍼트 on one line`);
          if (toS.top < at.bottom) within1px(toP.right, Math.max(...cells.map((c) => c.right)), `${where}: 퍼트 at the right edge`);
          else within1px(toS.left, Math.min(...cells.map((c) => c.left)), `${where}: under the hole's name, from the left edge`);
          expect(await sideScroll(page), where).toBe(0);
          await added?.evaluate((el) => el.remove());
        }
      });
    }
  });
}

/* ---------- v54: the golf set (the user's pick of three concepts, B+) ---------- */

test('draws the chosen view’s icon in lime lines, its colour changing over 150ms (at once with less motion); with the menu open, 메뉴’s (v54)', async ({ page }) => {
  await open(page);
  const lime = await token(page, '--lime');
  /** Each place on the island and whether its icon is drawn in lime: the icon's own colour, and its lines' paint. */
  const limeOn = () => page.evaluate((lime) => ['#tab-card', '#tab-entry', '#tab-hist', '#bar-menu'].filter((id) => {
    const ti = document.querySelector(`${id} .ti`)!;
    const svg = ti.querySelector('svg')!;
    return getComputedStyle(ti).color === lime && getComputedStyle(svg).stroke === lime;
  }), lime);
  await settled(page);
  expect(await limeOn()).toEqual(['#tab-entry']);
  // The pencil's lead, a small solid, takes the icon's colour too.
  expect(await page.locator('#tab-entry .ti svg .ic-s').evaluate((el) => getComputedStyle(el).fill)).toBe(lime);
  // 3:1 or more on the island's glass over the painted hole (9.7:1 measured), as every chosen edge.
  const [chosen] = await contrastOf(page, [{ sel: '#tab-entry .ti', min: 3, unders: ['paint'] }]);
  expect(chosen.ratio!, 'the chosen icon on the island').toBeGreaterThanOrEqual(3);
  // The colour moves with the view, over 150ms.
  const motion = await page.locator('#tab-card .ti').evaluate((el) => ({ property: getComputedStyle(el).transitionProperty, duration: getComputedStyle(el).transitionDuration }));
  expect(motion).toEqual({ property: 'color', duration: '0.15s' });
  await tab(page, '스코어카드').click();
  await settled(page);
  expect(await limeOn()).toEqual(['#tab-card']);
  // With the menu open, 메뉴 is the chosen one; closed, the view's again.
  await menu(page);
  await settled(page);
  expect(await limeOn()).toEqual(['#bar-menu']);
  await closeMenu(page);
  await settled(page);
  expect(await limeOn()).toEqual(['#tab-card']);
  // With less motion it changes at once.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await page.locator('#tab-card .ti').evaluate((el) => getComputedStyle(el).transitionDuration)).toBe('0s');
});

// 큰 글씨 grew the bar's words and left its icons at 22px (v48); the user's call: the icons grow to 24px with them.
for (const [width, height] of [[375, 553], [360, 640], [360, 740], [390, 844]] as const) {
  test(`draws the tab bar's icons at 24px in 큰 글씨 and 22px without, pushing nothing off a ${width}×${height} screen (v54)`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await open(page);
    const bar = () => page.evaluate(() => {
      const island = document.querySelector('.tabbar')!.getBoundingClientRect();
      const icons = [...document.querySelectorAll<SVGSVGElement>('.tabbar .ti svg')].map((svg) => {
        const r = svg.getBoundingClientRect();
        const row = svg.parentElement!.getBoundingClientRect();
        const tab = svg.closest('button')!.getBoundingClientRect();
        return {
          size: [r.width, r.height],
          row: row.height,
          inRow: r.top >= row.top - 0.5 && r.bottom <= row.bottom + 0.5,
          inTab: r.left >= tab.left - 0.5 && r.right <= tab.right + 0.5 && r.top >= tab.top - 0.5 && r.bottom <= tab.bottom + 0.5,
        };
      });
      const minus = [...document.querySelectorAll('#entry .step.minus')].filter((el) => el.getClientRects().length).map((el) => el.getBoundingClientRect().bottom);
      return { top: island.top, bottom: island.bottom, view: innerHeight, icons, lowest: Math.max(...minus) };
    });
    for (const big of [false, true]) {
      if (big) await bigText(page);
      await settled(page);
      const where = `${width}×${height}${big ? ' 큰 글씨' : ''}`;
      const b = await bar();
      const size = big ? 24 : 22;
      expect(b.icons.map(({ size }) => size), where).toEqual(Array(4).fill([size, size]));
      // Each in its tab's 24px row, which keeps its height: the bar does not grow.
      expect(b.icons.filter(({ inRow, inTab, row }) => !inRow || !inTab || row !== 24), where).toEqual([]);
      // The bar on the screen, and every capsule's − whole above it.
      expect(b.bottom, where).toBeLessThanOrEqual(b.view + 0.5);
      expect(b.lowest, `${where}: the capsules' − above the bar`).toBeLessThanOrEqual(b.top + 0.5);
      expect(await layoutFaults(page), where).toEqual([]);
    }
  });
}

// v53 measured the unlit hazard post at 2.24:1 on the glass, its --red-ink outline 1.80:1 and its water 2.85:1: the shape
// carried no 3:1 there. v54 outlines the post in the glyph's own colour and lightens the water on the glass.
test('outlines the hazard post in the glyph’s own colour and lightens its water on the glass: 3:1 or more, lit or not, in 큰 글씨 and 대비 높게 (v54)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  const [red, water, waterOnGlass, sandInk] = [await token(page, '--red'), await token(page, '--water'), await token(page, '--water-on-glass'), await token(page, '--sand-ink')];
  /** A paint of the hazard glyph as a mark in the glyph's place, so contrastOf reads it on the button's fill over the
   * card's glass and the painted hole. */
  const onButton = async (paint: string) => {
    await page.locator('#stake-hazard .pen-icon').evaluate((el, colour) => {
      const probe = el.appendChild(document.createElement('i'));
      probe.id = 'paint-probe';
      probe.textContent = '+';
      probe.style.color = colour;
    }, paint);
    const [read] = await contrastOf(page, [{ sel: '#paint-probe', min: 3, unders: ['paint'] }]);
    await page.locator('#paint-probe').evaluate((el) => el.remove());
    return read.ratio!;
  };
  const post = page.locator('#stake-hazard .stake-hazard');
  const water1 = page.locator('#stake-hazard .ic-water').first();
  for (const mode of ['보통', '큰 글씨', '대비 높게'] as const) {
    if (mode === '큰 글씨') await bigText(page);
    if (mode === '대비 높게') await page.emulateMedia({ contrast: 'more' });
    await page.getByRole('button', { name: '상세', exact: true }).click();
    if (await page.locator('#split-tip').isVisible()) await page.locator('#split-tip').click();
    await settled(page);
    // The post keeps its red face; its outline is the glyph's own colour (the card's light ink), the water lighter.
    const ink = await page.locator('#stake-hazard .pen-icon svg').evaluate((el) => getComputedStyle(el).color);
    expect(await post.evaluate((el) => getComputedStyle(el).fill), mode).toBe(red);
    expect(await post.evaluate((el) => getComputedStyle(el).stroke), mode).toBe(ink);
    expect(await water1.evaluate((el) => getComputedStyle(el).stroke), mode).toBe(waterOnGlass);
    expect(await onButton(ink), `${mode}: the post's outline`).toBeGreaterThanOrEqual(3);
    expect(await onButton(waterOnGlass), `${mode}: the water`).toBeGreaterThanOrEqual(3);
    // Lit, a penalty taken: the outline in the sand's ink and the water its own colour, on the sand (opaque).
    await page.getByRole('button', { name: '해저드 하나 더하기' }).click();
    await settled(page);
    expect(await post.evaluate((el) => getComputedStyle(el).stroke), `${mode} lit`).toBe(sandInk);
    expect(await water1.evaluate((el) => getComputedStyle(el).stroke), `${mode} lit`).toBe(water);
    expect(await edgeOf(page, ['#stake-hazard .stake-hazard', 'stroke'], ['#stake-hazard .pen-icon', 'backgroundColor']), `${mode} lit: the post's outline`).toBeGreaterThanOrEqual(3);
    expect(await edgeOf(page, ['#stake-hazard .ic-water', 'stroke'], ['#stake-hazard .pen-icon', 'backgroundColor']), `${mode} lit: the water`).toBeGreaterThanOrEqual(3);
    await page.locator('#undo').click();
    await expect(page.locator('#stake-hazard')).not.toHaveClass(/\bon\b/);
    await page.getByRole('button', { name: '기본', exact: true }).click();
  }
});

// 지난 라운드's home-screen card said the first visit's words beside a phone drawn in lines (v52's critique: two pictures
// for one sentence). v54: the same picture as the first visit's line.
test('shows 지난 라운드’s home-screen card with the first visit’s picture: the app’s icon on a phone, a lime + on its corner (v54)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  await seedHistory(page, [3]);
  await tab(page, '지난 라운드').click();
  const card = page.locator('#home-card');
  await expect(card).toBeVisible();
  const img = card.locator('.pk-phone img');
  await expect(img).toHaveAttribute('alt', '');
  expect(await img.getAttribute('src'), 'the tab\'s icon file').toBe(await page.locator('link[rel="icon"]').getAttribute('href'));
  await expect.poll(() => img.evaluate((i: HTMLImageElement) => (i.complete ? i.naturalWidth : 0)), 'loaded').toBeGreaterThan(0);
  await expect(card.locator('.pk-plus svg[data-icon="plus"]')).toHaveCount(1);
  await expect(card.locator('.nc-ico')).toHaveAttribute('aria-hidden', 'true');
  await expect(card.locator('svg[data-glyph]')).toHaveCount(0);
  for (const big of [false, true]) {
    if (big) {
      await bigText(page);
      await tab(page, '지난 라운드').click();
      await expect(card).toBeVisible();
    }
    await settled(page);
    const [area, phone, words, plus] = await Promise.all(['#home-card .nc-ico', '#home-card .pk-phone', '#home-h', '#home-card .pk-plus'].map((s) => rect(page, s)));
    // The first visit's sizes: a 44px area with a 28×44 phone, 48 and 30×48 in 큰 글씨.
    expect([area.width, area.height, phone.width, phone.height], big ? '큰 글씨' : '').toEqual(big ? [48, 48, 30, 48] : [44, 44, 28, 44]);
    // The phone on the heading's line, the + on its corner and clear of the words.
    within1px(midY(phone), midY(area), 'the phone in its area');
    within1px(midY(area), midY(words), 'the picture on the heading\'s midline');
    expect(plus.x + plus.width, 'the + clear of the words').toBeLessThanOrEqual(words.x);
    expect(await layoutFaults(page)).toEqual([]);
  }
});

/* ---------- v56: Dieter Rams's details (the user's four picks of 시안 C, on v54's colours, glass and painted course) ---------- */
test.describe('v56: Dieter Rams’s details', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  /** A control's face, grain, ring and corners as the browser computes them. */
  const face = (page: Page, selector: string) => page.locator(selector).first().evaluate((el) => {
    const s = getComputedStyle(el);
    return { bg: s.backgroundColor, grain: s.backgroundImage, ring: s.boxShadow, radius: s.borderTopLeftRadius };
  });

  test('every button, chip and ‹ › is a metal key, and what is chosen and the main action a lighter key with the lime edge (v56)', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#picker')).toBeVisible();
    await settled(page);
    expect(await token(page, '--key')).toBe(KEY);
    expect(await token(page, '--key-on')).toBe(KEY_ON);
    // The first screen: a region, the holes, a nine and 라운드 넣기 are keys; the chosen ones and 이 코스로 시작 lighter
    // keys with the lime edge. 6px corners, the grain over the face, the cut edge inside and the seat outside.
    for (const selector of ['#picker-areas .chip[aria-pressed="false"]', '#picker-len button[aria-pressed="false"]', '#picker-chosen button[aria-checked="false"]', '#picker-enter']) {
      expect(await face(page, selector), selector).toEqual({ bg: KEY, grain: expect.stringContaining('repeating-linear-gradient'), ring: KEY_RING, radius: '6px' });
    }
    for (const selector of ['#picker-areas .chip[aria-pressed="true"]', '#picker-len button[aria-pressed="true"]', '#picker-chosen button[aria-checked="true"]', '#picker-start']) {
      expect(await face(page, selector), selector).toEqual({ bg: KEY_ON, grain: expect.stringContaining('repeating-linear-gradient'), ring: KEY_ON_RING, radius: '6px' });
    }
    await page.getByRole('button', { name: '이 코스로 시작' }).click();
    await expect(page.locator('#picker')).toBeHidden();
    // 기록: ‹ (disabled on hole 1, still a key) and ›, the length, 홀 안내, a club's name and 되돌리기.
    await tap(page, 'driver');
    for (const selector of ['#prev-hole', '#next-hole', '#hole-info .meta', '#info-btn', '#lbl-driver .lbl-in', '#undo .u-pill']) {
      expect(await face(page, selector), selector).toEqual({ bg: KEY, grain: expect.stringContaining('repeating-linear-gradient'), ring: KEY_RING, radius: '6px' });
    }
    // 스코어카드: 파 수정 and 라운드 마치기 keys. 스코어카드 | 분석 changes the view, so since v57 (the user's pick of B) its
    // two are the card's underline tabs: no face, no grain, no edge (the v57 test reads their mark).
    await showCard(page);
    for (const selector of ['#edit-par', '#finish-top .fin-pill']) expect((await face(page, selector)).bg, selector).toBe(KEY);
    for (const selector of ['#sc-pick-card', '#sc-pick-analysis']) {
      expect(await face(page, selector), selector).toEqual({ bg: 'rgba(0, 0, 0, 0)', grain: 'none', ring: 'none', radius: expect.any(String) });
    }
  });

  test('the hole switcher, the score badge, the figures and the search field are windows; PAR and HCP in spaced capitals; the counters grained and grooved (v56)', async ({ page }) => {
    await open(page);
    for (const selector of ['#entry .nav-pill', '#badge']) {
      const w = await face(page, selector);
      expect(w.bg, selector).toBe(WINDOW);
      expect(w.radius, selector).toBe('8px');
      expect(w.ring, selector).toMatch(/0px 2px 8px 0px inset/);
    }
    for (const label of await page.locator('#entry .nav-stat span').all()) {
      const s = await label.evaluate((el) => ({ case: getComputedStyle(el).textTransform, spacing: parseFloat(getComputedStyle(el).letterSpacing) }));
      expect(s.case).toBe('uppercase');
      expect(s.spacing).toBeGreaterThan(0);
    }
    // Still read as the words (the capitals are the style's).
    await expect(page.locator('#entry .nav-stat span').first()).toHaveText('Par');
    // The counters: the grain on both halves, the split an engraved groove: its lit lip (the capsule's soft ink, solid) and the dark cut above.
    for (const half of ['.club-driver .step.plus', '.club-driver .step.minus']) expect((await face(page, half)).grain, half).toContain('repeating-linear-gradient');
    const groove = await page.locator('.club-driver .num-row').evaluate((el) => {
      const s = getComputedStyle(el, '::before');
      return { style: s.borderTopStyle, colour: s.borderTopColor, light: s.boxShadow };
    });
    expect(groove).toEqual({ style: 'solid', colour: 'rgba(255, 255, 255, 0.35)', light: 'rgba(0, 0, 0, 0.5) 0px -1px 0px 0px' });
    expect((await face(page, '.club-driver .pill')).radius).toBe('8px');
    // 스코어카드's figures under the round's score.
    await tap(page, 'driver');
    await showCard(page);
    expect((await face(page, '.sh-stats div')).bg).toBe(WINDOW);
    // The first screen's search field, a well.
    await menu(page, '새 라운드');
    await page.locator('#new-round').click();
    expect((await face(page, '.pk-search')).bg).toBe(WINDOW);
  });

  test('the hole dial: a tick for every hole round the hole number, at its place on the round, the current one lime and the played ones lit (v56)', async ({ page }) => {
    await open(page);
    const ticks = page.locator('#ticks i');
    await expect(ticks).toHaveCount(18);
    await expect(page.locator('#ticks')).toBeVisible();
    const lime = await token(page, '--lime');
    const place = async (k: number) => {
      const ring = await rect(page, '#hole-btn');
      const b = (await ticks.nth(k).boundingBox())!;
      const [x, y] = [b.x + b.width / 2 - (ring.x + ring.width / 2), b.y + b.height / 2 - (ring.y + ring.height / 2)];
      return { r: Math.hypot(x, y), deg: (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360 };
    };
    // 34px out, inside the 80px ring's lime edge, hole k at k × 20° clockwise from the top.
    for (const k of [0, 4, 9, 13, 17]) {
      const p = await place(k);
      expect(Math.abs(p.r - 34), `tick ${k + 1} out`).toBeLessThan(1);
      expect(Math.min(Math.abs(p.deg - k * 20), 360 - Math.abs(p.deg - k * 20)), `tick ${k + 1} angle`).toBeLessThan(2);
    }
    const paint = (k: number) => ticks.nth(k).evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(await paint(0)).toBe(lime);
    expect(await paint(1)).toBe('rgba(255, 255, 255, 0.24)');
    // Hole 1 played and hole 2 on: the first lit, the second the lime one.
    await tap(page, 'driver');
    await tap(page, 'approach');
    await tap(page, 'putts', 2);
    await next(page).click();
    await expect(page.locator('#hole-n')).toHaveText('2');
    await expect(ticks.nth(0)).toHaveAttribute('data-t', 'done');
    expect(await paint(0)).toBe(await token(page, '--on-glass'));
    expect(await paint(1)).toBe(lime);
    // A short screen's 64px ring: the ticks 27px out.
    await page.setViewportSize({ width: 375, height: 553 });
    await settled(page);
    expect(Math.abs((await place(1)).r - 27), 'tick 2 out on the small ring').toBeLessThan(1);
  });

  test('a 9-hole round’s dial has nine ticks, 40° apart (v56)', async ({ page }) => {
    await page.goto('/');
    await page.locator('#picker-len button[data-holes="9"]').click();
    await page.getByRole('button', { name: '이 코스로 시작' }).click();
    await expect(page.locator('#picker')).toBeHidden();
    const ticks = page.locator('#ticks i');
    await expect(ticks).toHaveCount(9);
    const ring = await rect(page, '#hole-btn');
    const b = (await ticks.nth(2).boundingBox())!;
    const deg = (Math.atan2(b.x + b.width / 2 - (ring.x + ring.width / 2), -(b.y + b.height / 2 - (ring.y + ring.height / 2))) * 180 / Math.PI + 360) % 360;
    expect(Math.abs(deg - 80), 'hole 3 at 80°').toBeLessThan(2);
  });

  test('the name plate: the app’s name in spaced capitals, the model where the row has room, the lamp lit while a round is open (v56)', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#picker')).toBeVisible();
    const name = page.locator('#picker .pb-name');
    await expect(name).toHaveText('Fairway Note');
    expect(await name.evaluate((el) => getComputedStyle(el).textTransform)).toBe('uppercase');
    // A mark, as Range Note's engraved name: the one 10px size, and decoration to a screen reader (the words' 13px floor
    // leaves it out for that).
    expect(await name.evaluate((el) => getComputedStyle(el).fontSize)).toBe('10px');
    await expect(page.locator('#picker .pk-brand')).toHaveAttribute('aria-hidden', 'true');
    const model = page.locator('#picker .pb-model');
    await expect(model).toHaveText('FN-18');
    await expect(model).toBeVisible();
    // A first visit: no round, the lamp dark.
    const lamp = page.locator('#pb-lamp');
    await expect(lamp).not.toHaveClass(/\bon\b/);
    expect(await lamp.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(await token(page, '--lamp-off'));
    await page.getByRole('button', { name: '이 코스로 시작' }).click();
    await menu(page, '새 라운드');
    await page.locator('#new-round').click();
    await expect(page.locator('#picker')).toBeVisible();
    // A round open behind the picker: the lamp lit, the lime.
    await expect(lamp).toHaveClass(/\bon\b/);
    expect(await lamp.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(await token(page, '--lime'));
    // Between 홈 and 취소 and clear of both, on a 390 phone with the model and on a 360 one, where the model steps aside.
    for (const width of [390, 360]) {
      await page.setViewportSize({ width, height: 800 });
      await settled(page);
      const brand = await rect(page, '#picker .pk-brand');
      const home = await rect(page, '#picker-home');
      const cancel = await rect(page, '#picker-cancel');
      expect(brand.x, `${width}: clear of 홈`).toBeGreaterThanOrEqual(home.x + home.width);
      expect(brand.x + brand.width, `${width}: clear of 취소`).toBeLessThanOrEqual(cancel.x);
      await expect(model, `${width}`).toBeVisible({ visible: width === 390 });
    }
  });

  test('대비 높게: the keys lose their grain and the windows are solid (v56)', async ({ page }) => {
    await page.emulateMedia({ contrast: 'more' });
    await open(page);
    expect((await face(page, '#next-hole')).grain).not.toContain('gradient');
    expect((await face(page, '#entry .nav-pill')).bg).toBe('rgb(4, 12, 8)');
  });
});

/* ---------- v57: one language for changing the view (the user's pick of B) ---------- */
// What changes the view is a tab (기본·상세·음성, 스코어카드 | 분석, the island); what picks a value or does a thing is a key.
// 스코어카드 | 분석 wears 기록's underline again, and 라운드 마치기 is the one key in its row.
test.describe('v57: the scorecard switch as the card’s tabs', () => {
  /** A tab's look and its mark, as the browser computes them. */
  const markOf = (page: Page, selector: string) => page.locator(selector).first().evaluate((el) => {
    const s = getComputedStyle(el);
    const b = getComputedStyle(el, '::before');
    return {
      shown: b.content !== 'none' && b.content !== 'normal' && b.display !== 'none',
      width: b.width, height: b.height, bottom: b.bottom, fill: b.backgroundColor, ink: s.color,
    };
  });
  /** The middle of a control's words and of the control, to see the underline (centred on the control) sits under them. */
  const wordAndBox = (page: Page, selector: string) => page.locator(selector).first().evaluate((el) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const w = range.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return { word: w.left + w.width / 2, box: r.left + r.width / 2, height: r.height };
  });

  for (const [width, height] of [[360, 740], [375, 667], [390, 844]] as const) {
    for (const big of [false, true]) {
      test(`스코어카드 | 분석 wears 기록's underline on a ${width}×${height} phone${big ? ' in 큰 글씨' : ''}, 라운드 마치기 the one key in its row (v57)`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await open(page);
        if (big) await bigText(page);
        await settled(page);
        const record = await markOf(page, ".sheet .mode[aria-pressed='true']");
        expect(record.shown, '기록’s chosen tab marked').toBe(true);
        await showCard(page);
        await settled(page);
        for (const [chosen, other] of [['#sc-pick-card', '#sc-pick-analysis'], ['#sc-pick-analysis', '#sc-pick-card']] as const) {
          if (chosen === '#sc-pick-analysis') {
            await page.locator(chosen).click();
            await settled(page);
          }
          // The chosen one: the same mark as 기록's chosen tab, white words; the other soft words and no mark.
          expect(await markOf(page, chosen), chosen).toEqual(record);
          const rest = await markOf(page, other);
          expect(rest.shown, `${other}: no mark`).toBe(false);
          expect(rest.ink, `${other}: soft words`).toBe('rgba(244, 247, 240, 0.66)');
          // No face, no grain, no edge: tabs, not keys.
          for (const selector of [chosen, other]) {
            const look = await page.locator(selector).evaluate((el) => {
              const s = getComputedStyle(el);
              return [s.backgroundColor, s.backgroundImage, s.boxShadow];
            });
            expect(look, selector).toEqual(['rgba(0, 0, 0, 0)', 'none', 'none']);
          }
          // The underline under the words: their middle and the tab's within 1px; the tab 44px tall, as before v56.
          const at = await wordAndBox(page, chosen);
          within1px(at.word, at.box, `${chosen}: the underline under its words`);
          expect(at.height, `${chosen}: a 44px tab`).toBe(44);
        }
        // 라운드 마치기 stays a key, the row's one.
        const pill = await page.locator('#finish-top .fin-pill').evaluate((el) => [getComputedStyle(el).backgroundColor, getComputedStyle(el).boxShadow]);
        expect(pill).toEqual([KEY, KEY_RING]);
        expect(await page.locator('#card-view').evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
      });
    }
  }

  // v23: every control answers a press. A key sinks 1px and darkens; a tab, on the scorecard as on 기록's card, does not
  // sink or fill: its soft words come up white while it is held.
  test('a pressed tab does not sink as a key does; its words come up white, on both cards (v57)', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    await settled(page);
    const held = async (selector: string) => {
      const tab = page.locator(selector);
      const box = (await tab.boundingBox())!;
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await settled(page);   // the scorecard's tabs ease their colour in over .12s (v23)
      const s = await tab.evaluate((el) => [getComputedStyle(el).translate, getComputedStyle(el).backgroundColor, getComputedStyle(el).boxShadow, getComputedStyle(el).color]);
      await page.mouse.up();
      await settled(page);
      return s;
    };
    expect(await held('.sheet .mode[data-mode="detail"]'), '상세').toEqual(['none', 'rgba(0, 0, 0, 0)', 'none', 'rgb(244, 247, 240)']);
    await showCard(page);
    await settled(page);
    expect(await held('#sc-pick-analysis'), '분석').toEqual(['none', 'rgba(0, 0, 0, 0)', 'none', 'rgb(244, 247, 240)']);
    await expect(page.locator('#sc-pick-analysis')).toHaveAttribute('aria-checked', 'true');
  });
});

/* ---------- v58: 넣기's cells as a paper scorecard's, the front nine and the back nine a line each (the user's pick of A) ---------- */
test.describe('v58: 넣기’s cells as the front nine and the back nine', () => {
  type Edge = { left: number; right: number; top: number; bottom: number };
  /** Each nine's head (its words and its sum) and its cells, as drawn. */
  const ninesOf = (page: Page) => page.locator('#quick .qe-nine').evaluateAll((list) => {
    const edge = (r: DOMRect) => ({ left: r.left, right: r.right, top: r.top, bottom: r.bottom });
    const words = (el: Element) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      return edge(range.getBoundingClientRect());
    };
    return list.map((nine) => ({
      name: words(nine.querySelector('.qe-nine-name')!),
      sum: words(nine.querySelector('.qe-nine-sum')!),
      cells: [...nine.querySelectorAll('.qe-cell')].map((c) => edge(c.getBoundingClientRect())),
    }));
  });
  /** How many cells stand in each line of a nine. */
  const lines = (cells: Edge[]) => {
    const tops = new Map<number, number>();
    for (const c of cells) tops.set(Math.round(c.top), (tops.get(Math.round(c.top)) ?? 0) + 1);
    return [...tops.values()];
  };
  async function start(page: Page, big: boolean) {
    await page.goto('/');
    if (big) await bigText(page);
    await page.getByRole('button', { name: '이 코스로 시작' }).click();
    await expect(page.locator('#picker')).toBeHidden();
    await openQuickEntry(page);
  }

  for (const [width, height] of [[360, 740], [375, 667], [390, 844]] as const) {
    test.describe(`on a ${width}×${height} phone`, () => {
      test.use({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
      for (const big of [false, true]) {
        test(`each nine is one line of nine, hole 10 under hole 1, its head on the cells’ edges${big ? ' in 큰 글씨' : ''} (v58)`, async ({ page }) => {
          await start(page, big);
          await qeHole(page, '+1', '2');
          await qeHole(page, '파', '1');
          await qeChip(page, '모름').click();
          await settled(page);
          const [front, back] = await ninesOf(page);
          for (const nine of [front, back]) {
            expect(lines(nine.cells)).toEqual([9]);
            for (const c of nine.cells) within1px(c.right - c.left, front.cells[0].right - front.cells[0].left, 'every cell one width');
            expect(nine.cells[0].right - nine.cells[0].left, 'a cell wide enough to tap').toBeGreaterThanOrEqual(32);
            within1px(nine.name.left, nine.cells[0].left, 'the head from the first cell’s left edge');
            within1px(nine.sum.right, nine.cells[8].right, 'the sum to the last cell’s right edge');
          }
          // Entered, 모름 or empty, a cell keeps its four lines level with its neighbours', as a card's rows run across.
          for (const line of ['.qe-no', 'b', '.qe-d', '.qe-p']) {
            const tops = await page.locator(`#quick .qe-nine:has([data-hole="1"]) .qe-cell ${line}`).evaluateAll((list) => list.map((el) => el.getBoundingClientRect().top));
            expect(Math.max(...tops) - Math.min(...tops), `${line} level across the nine`).toBeLessThanOrEqual(0.1);
          }
          back.cells.forEach((c, i) => within1px(c.left, front.cells[i].left, `hole ${i + 10} under hole ${i + 1}`));
          // A head stands with its own nine: nearer its cells than the nine above it.
          expect(back.cells[0].top - back.name.bottom, 'the head nearer its own cells').toBeLessThan(back.name.top - front.cells[0].bottom);
          expect.soft(await layoutFaults(page), '넣기').toEqual([]);
          expect(await sideScroll(page)).toBe(0);
          if (!big && height >= 740) expect(await page.locator('#quick').evaluate((d) => d.scrollHeight - d.clientHeight), 'no scrolling while entering').toBeLessThanOrEqual(0);
        });
      }
    });
  }

  // At 200% nine cells to a line are narrower than "모름": five and four, and three to a line where 큰 글씨 is on too.
  test.describe('at 200%', () => {
    test.use({ viewport: { width: 195, height: 422 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    for (const [big, want] of [[false, [5, 4]], [true, [3, 3, 3]]] as const) {
      test(`a nine goes ${want.join(' + ')} to a line${big ? ' in 큰 글씨' : ''}, 모름 whole in its cell (v58)`, async ({ page }) => {
        await start(page, big);
        await qeChip(page, '모름').click();
        await settled(page);
        for (const nine of await ninesOf(page)) expect(lines(nine.cells)).toEqual(want);
        expect.soft(await layoutFaults(page), '넣기').toEqual([]);
        expect(await sideScroll(page)).toBe(0);
      });
    }
  });

  // The widest words a cell holds (모름, 10, 파 5) and the longest sum, with wider letters and other fonts as Linux and
  // Android may draw them: nothing spills out of a cell or runs off, however many stand in a line.
  for (const [width, height, big, want] of [
    [360, 740, false, [9]], [360, 740, true, [9]], [320, 568, false, [9]], [320, 568, true, [5, 4]], [277, 569, false, [5, 4]], [195, 422, false, [5, 4]], [195, 422, true, [3, 3, 3]],
  ] as const) {
    test.describe(`on a ${width}×${height} screen, in other fonts too`, () => {
      // Only to add the widening styles: the page's own CSP blocks injected styles.
      test.use({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, bypassCSP: true });
      test(`모름, a ten and a nine's sum keep to their places, ${want.join(' + ')} to a line${big ? ' in 큰 글씨' : ''} (v58)`, async ({ page }) => {
        await start(page, big);
        await qeChip(page, '모름').click();
        await qeHole(page, '+6', '5');
        await qeHole(page, '+7', '5');
        for (const style of [null, WIDER, OTHER_TYPE]) {
          const added = style ? await page.addStyleTag({ content: style }) : null;
          await settled(page);
          for (const nine of await ninesOf(page)) expect(lines(nine.cells)).toEqual([...want]);
          for (const end of ['top', 'bottom'] as const) {
            await page.locator('#quick').evaluate((d, e) => { d.scrollTop = e === 'top' ? 0 : d.scrollHeight; }, end);
            expect.soft(await layoutFaults(page, '#quick'), `${style ?? 'as drawn'}, ${end}`).toEqual([]);
          }
          expect(await sideScroll(page)).toBe(0);
          await added?.evaluate((el) => el.remove());
        }
      });
    });
  }

  test('each nine is a named group whose head adds up the holes entered, and a cell keeps its putts as a number (v58)', async ({ page }) => {
    await open(page);
    await openQuickEntry(page);
    const front = page.locator('#quick').getByRole('group', { name: '전반 새별', exact: true });
    const back = page.locator('#quick').getByRole('group', { name: '후반 레이크', exact: true });
    await expect(front.locator('.qe-cell')).toHaveCount(9);
    await expect(back.locator('.qe-cell')).toHaveCount(9);
    const sum = (nine: typeof front) => nine.locator('.qe-nine-sum');
    await expect(sum(front).locator('[aria-hidden="true"]')).toHaveText('–');
    await expect(sum(front).locator('.sr-only')).toHaveText('넣은 홀 없음');
    // Everis 새별: hole 1 is a par 4, hole 2 a par 4; 모름 on hole 3 counts nowhere.
    await qeChip(page, '+1').click();
    await expect(sum(front)).toHaveText('5타 (+1)');
    await qeChip(page, '2').click();
    await expect(sum(front)).toHaveText('5타 (+1) · 퍼트 2');
    await qeHole(page, '파', '1');
    await qeChip(page, '모름').click();
    await expect(sum(front)).toHaveText('9타 (+1) · 퍼트 3');
    await expect(qeCell(page, 1).locator('.qe-p')).toHaveText('2');
    await expect(qeCell(page, 1)).toHaveAttribute('aria-label', '1번 홀 파 4, 5타, 퍼트 2');
    await expect(sum(back).locator('[aria-hidden="true"]')).toHaveText('–');
    await qeCell(page, 10).click();
    await qeHole(page, '−1', '1');
    await expect(sum(back)).toHaveText('3타 (-1) · 퍼트 1');
    await expect(page.locator('#qe-total')).toHaveText('12타 (E)');
  });

  test('a nine-hole round is one nine, and a typed-in course says 전반 and 후반 alone (v58)', async ({ page }) => {
    await open(page);
    await showPast(page);
    await page.locator('#hist-add').click();
    await page.locator('.pk-len').getByRole('button', { name: '9홀' }).click();
    await page.getByRole('button', { name: '다음' }).click();
    await expect(page.locator('#quick .qe-nine')).toHaveCount(1);
    await expect(page.locator('#quick .qe-cell')).toHaveCount(9);
    await expect(page.locator('#quick').getByRole('group', { name: '9홀 새별', exact: true })).toBeVisible();
    await page.locator('#qe-cancel').click();
    await page.locator('#hist-add').click();
    await page.locator('.pk-len').getByRole('button', { name: '18홀' }).click();
    await page.locator('#picker-list button', { hasText: '직접 입력' }).click();
    await page.getByRole('textbox', { name: '골프장 이름' }).fill('동네 골프장');
    await page.getByRole('button', { name: '다음' }).click();
    await expect(page.locator('#quick').getByRole('group', { name: '전반', exact: true })).toBeVisible();
    await expect(page.locator('#quick').getByRole('group', { name: '후반', exact: true })).toBeVisible();
  });

  // v57 left the scorecard's tabs easing their words' colour over .12s and 기록's turning at once: one rule now.
  test('both cards’ tabs turn their words’ colour alike (v58)', async ({ page }) => {
    await open(page);
    const ease = (selector: string) => page.locator(selector).first().evaluate((el) => { const s = getComputedStyle(el); return [s.transitionProperty, s.transitionDuration, s.transitionTimingFunction]; });
    const record = await ease('.sheet .mode');
    expect(record).toEqual(['background-color, color', '0.12s', 'ease-out']);
    await showCard(page);
    expect(await ease('#sc-pick-analysis')).toEqual(record);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const selector of ['.sheet .mode', '#sc-pick-analysis']) expect((await ease(selector))[0], selector).toBe('none');
  });
});

/* ---------- v59: the painted ground's code, asked for again when it did not load ---------- */
test.describe('v59: the painted ground after its code failed to load', () => {
  // The worker would answer from its own copy; here the page asks the network itself.
  test.use({ serviceWorkers: 'block' });

  test('the flat drawing stands in without an error, and the next hole asks again and is painted (v59)', async ({ page }, testInfo) => {
    let down = true;
    let asked = 0;
    await page.route('**/course-paint-*.js', (route) => {
      asked += 1;
      return down ? route.abort() : route.continue();
    });
    await open(page);
    await expect.poll(() => asked, 'the painter asked for').toBeGreaterThan(0);
    await settled(page);
    const course = page.locator('#course');
    const paint = page.locator('#course-paint');
    // The hole is there, drawn flat: its shapes keep their own fills, and no empty canvas lies under them.
    await expect(course).not.toHaveClass(/painted/);
    await expect(paint).toBeHidden();
    await expect(course.locator('.green').first()).toBeAttached();
    expect(await course.locator('.green').first().evaluate((el) => getComputedStyle(el).fill)).not.toBe('rgba(0, 0, 0, 0)');
    // Still down on the next hole: asked for once more there, not over and over.
    const before = asked;
    await pickHole(page, 1);
    await settled(page);
    await expect(course).not.toHaveClass(/painted/);
    const tries = asked - before;
    expect(tries, 'asked again on a new drawing').toBeGreaterThan(0);
    expect(tries, 'once a drawing, no loop').toBeLessThanOrEqual(3);
    // Back up: the next hole is painted, and once loaded the code is not asked for again.
    down = false;
    await pickHole(page, 2);
    await expect(course).toHaveClass(/painted/);
    await expect(paint).toBeVisible();
    const loaded = asked;
    await pickHole(page, 3);
    await expect(course).toHaveClass(/painted/);
    expect(asked, 'loaded once').toBe(loaded);
    // The browser itself logs each request this test broke; those lines alone are taken out, so that anything the app
    // raises still fails the test in afterEach.
    const errors = (testInfo as unknown as { pageErrors: string[] }).pageErrors;
    const kept = errors.filter((line) => !/^Failed to load resource: net::ERR_FAILED$/.test(line));
    errors.splice(0, errors.length, ...kept);
  });
});

/* ---------- v60: 기본's chips say the club's name ---------- */
// The user's pick (A of three): in 기본 each chip says its club by name, in the icon's place, as 상세's 세컨 and 어프로치
// already did; 상세's 드라이버 and 퍼터 keep their icons. The name stays whole: the chevron is the 18px of a row, and steps
// aside where a column has no room for both (큰 글씨 on a 360 or 375 phone, 200%).
for (const [width, height] of [[360, 740], [375, 667], [390, 844]]) {
  test.describe(`v60: 기본's club names on a ${width}×${height} phone`, () => {
    test.use({ viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

    for (const big of [false, true]) {
      test(`each 기본 chip says its club whole, centred over its capsule${big ? ' in 큰 글씨' : ''} (v60)`, async ({ page }) => {
        await open(page);
        if (big) {
          await page.evaluate((key) => localStorage.setItem(key, JSON.stringify({ ...JSON.parse(localStorage.getItem(key) ?? '{}'), big: true })), PREFS_KEY);
          await page.reload();
          await expect(page.locator('body')).toHaveClass(/big/);
        }
        await atRest(page);
        for (const [key, said] of [['driver', '드라이버'], ['approach', '그린까지'], ['putts', '퍼터']] as const) {
          const where = `${width} ${big ? 'big' : 'standard'} ${key}`;
          const name = page.locator(`#name-${key}`);
          await expect(name, where).toHaveText(said);
          const [chip, col, pill, word] = await Promise.all([rect(page, `#lbl-${key} .lbl-in`), rect(page, `.club-${key}`), rect(page, `.club-${key} .pill`), rect(page, `#name-${key}`)]);
          // Seen, not the screen reader's 1px, and whole.
          expect(word.width, `${where}: name shown`).toBeGreaterThan(20);
          expect(await name.evaluate((el) => el.scrollWidth - el.clientWidth), `${where}: name whole`).toBeLessThanOrEqual(0);
          expect(await name.evaluate((el) => [getComputedStyle(el).fontSize, getComputedStyle(el).color]), `${where}: name ink`).toEqual([big ? '16px' : '13px', 'rgb(244, 247, 240)']);
          // The name stands in the icon's place.
          await expect(page.locator(`#lbl-${key} .lbl-in > svg`), `${where}: no icon`).toBeHidden();
          // The chip inside its column, its middle on the capsule's (1px).
          expect(chip.x, `${where}: chip left`).toBeGreaterThanOrEqual(col.x - 0.5);
          expect(chip.x + chip.width, `${where}: chip right`).toBeLessThanOrEqual(col.x + col.width + 0.5);
          expect(Math.abs(chip.x + chip.width / 2 - (pill.x + pill.width / 2)), `${where}: chip centred on its capsule`).toBeLessThanOrEqual(1);
          expect(word.x, `${where}: name inside its chip`).toBeGreaterThanOrEqual(chip.x);
          expect(word.x + word.width, `${where}: name inside its chip`).toBeLessThanOrEqual(chip.x + chip.width);
          // The chevron is the row's 18px: on the name's line, after it and inside the chip, or, with no room beside the
          // name, wrapped wholly below the words' line, out of sight.
          const line = await rect(page, `#lbl-${key} .lbl-words`);
          // Where 큰 글씨 leaves no room in the column the chevron is gone from all three (checked below the loop).
          const c = await page.locator(`#lbl-${key} .lbl-chev svg`).boundingBox();
          if (c) expect(c.width, `${where}: chevron size`).toBe(18);
          if (c && c.y < line.y + line.height) {
            expect(Math.abs(c.y + c.height / 2 - (word.y + word.height / 2)), `${where}: chevron on the name's line`).toBeLessThanOrEqual(1);
            expect(c.x, `${where}: chevron after the name`).toBeGreaterThanOrEqual(word.x + word.width);
            expect(c.x + c.width, `${where}: chevron inside its chip`).toBeLessThanOrEqual(chip.x + chip.width);
          }
          // The words' line in the chip's middle (1px).
          expect(Math.abs(line.y + line.height / 2 - (chip.y + chip.height / 2)), `${where}: words centred in the chip`).toBeLessThanOrEqual(1);
        }
        // One look across the row: the three chevrons shown, or none (with the app's font, none wraps out of sight).
        const shown = await Promise.all(['driver', 'approach', 'putts'].map(async (k) => {
          const [c, line] = await Promise.all([page.locator(`#lbl-${k} .lbl-chev svg`).boundingBox(), rect(page, `#lbl-${k} .lbl-words`)]);
          return !!c && c.y < line.y + line.height;
        }));
        expect(new Set(shown).size, `chevrons alike across the row: ${shown}`).toBe(1);
        // On a 390 phone there is room for them, in 큰 글씨 too; on a 360 or 375 phone in 큰 글씨 there is not.
        expect(shown[0], 'chevrons shown').toBe(!big || width >= 390);
        // The three names on one line (1px).
        const ys = await Promise.all(['driver', 'approach', 'putts'].map(async (k) => { const r = await rect(page, `#name-${k}`); return r.y + r.height / 2; }));
        expect(Math.max(...ys) - Math.min(...ys), 'names on one line').toBeLessThanOrEqual(1);
        // The button still says what it opens; 상세 still shows 드라이버 and 퍼터 as icons.
        await expect(page.locator('#lbl-approach')).toHaveAccessibleName('그린까지 샷 세부');
        await page.getByRole('button', { name: '상세', exact: true }).tap();
        await atRest(page);
        for (const key of ['driver', 'putts']) {
          await expect(page.locator(`#lbl-${key} .lbl-in > svg`), `상세 ${key} icon`).toBeVisible();
          expect((await rect(page, `#name-${key}`)).width, `상세 ${key} name for the screen reader only`).toBeLessThanOrEqual(1);
        }
        expect(await sideScroll(page)).toBe(0);
      });
    }

    test('기본’s names read 4.5:1 on the card, and the first one says 티샷 on a par 3 (v60)', async ({ page }) => {
      await open(page);
      await settled(page);
      const card = await underCard(page);
      for (const r of await contrastOf(page, ['#name-driver', '#name-approach', '#name-putts'].map((sel) => ({ sel, min: 4.5, unders: card })))) {
        expect(r.ratio, `${r.sel}: ${r.nothing ? 'nothing read under it' : 'not found'}`).not.toBeNull();
        expect(r.size, r.sel).toBeGreaterThanOrEqual(13);
        expect(r.ratio!, r.sel).toBeGreaterThanOrEqual(4.5);
      }
      for (let i = 0; i < 3; i++) await page.locator('#next-hole').click();
      await expect(page.locator('#hole-par')).toHaveText('Par 3');
      await expect(page.locator('#name-driver')).toHaveText('티샷');
      expect((await rect(page, '#name-driver')).width).toBeGreaterThan(20);
      expect(await page.locator('#name-driver').evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
    });
  });
}

test.describe('v60: 기본’s club names at 200%', () => {
  test.use({ viewport: { width: 195, height: 422 }, isMobile: true, hasTouch: true, deviceScaleFactor: 4 });

  for (const big of [false, true]) {
    test(`each name stays whole in its chip, breaking onto two lines if it must${big ? ' in 큰 글씨' : ''} (v60)`, async ({ page }) => {
      await open(page);
      if (big) {
        await page.evaluate((key) => localStorage.setItem(key, JSON.stringify({ ...JSON.parse(localStorage.getItem(key) ?? '{}'), big: true })), PREFS_KEY);
        await page.reload();
        await expect(page.locator('body')).toHaveClass(/big/);
      }
      await atRest(page);
      for (const key of ['driver', 'approach', 'putts']) {
        const [chip, col, word] = await Promise.all([rect(page, `#lbl-${key} .lbl-in`), rect(page, `.club-${key}`), rect(page, `#name-${key}`)]);
        expect(word.width, `${key} shown`).toBeGreaterThan(10);
        expect(await page.locator(`#name-${key}`).evaluate((el) => el.scrollWidth - el.clientWidth), `${key} whole`).toBeLessThanOrEqual(0);
        expect(chip.x, `${key} chip left`).toBeGreaterThanOrEqual(col.x - 0.5);
        expect(chip.x + chip.width, `${key} chip right`).toBeLessThanOrEqual(col.x + col.width + 0.5);
        expect(word.y, `${key} name inside its chip`).toBeGreaterThanOrEqual(chip.y - 0.5);
        expect(word.y + word.height, `${key} name inside its chip`).toBeLessThanOrEqual(chip.y + chip.height + 0.5);
        // At most two lines (드라/이버), the chip between the card's tabs and its capsule, over neither.
        const lines = await page.locator(`#name-${key}`).evaluate((el) => Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight)));
        expect(lines, `${key} lines`).toBeLessThanOrEqual(2);
        const [tabs, pill] = await Promise.all([rect(page, '.sheet .mode-tabs'), rect(page, `.club-${key} .pill`)]);
        expect(chip.y, `${key} chip under the tabs`).toBeGreaterThanOrEqual(tabs.y + tabs.height - 0.5);
        expect(chip.y + chip.height, `${key} chip above its capsule`).toBeLessThanOrEqual(pill.y + 0.5);
        const button = await rect(page, `#lbl-${key}`);
        expect(chip.y, `${key} chip inside its button`).toBeGreaterThanOrEqual(button.y - 0.5);
        expect(chip.y + chip.height, `${key} chip inside its button`).toBeLessThanOrEqual(button.y + button.height + 0.5);
      }
      expect(await layoutFaults(page)).toEqual([]);
      expect(await sideScroll(page)).toBe(0);
    });
  }
});

// v61: the round summary's last tile tells this round's place among the kept rounds on its course, with the course's
// best and average (whole rounds only, entered ones included), and only once there is a whole kept round to compare.
test.describe('이 코스 기록 in 라운드 요약 (v61)', () => {
  /**
   * Plays every hole of the round on screen in par plus one on the first `over` holes, keeps `past` rounds (each par
   * plus its number of holes in one more) on `course` (this round's own when not given), dated September, then
   * finishes the round from 스코어카드: the summary is up and at rest.
   */
  async function finishOnCourse(page: Page, over: number, past: number[], course?: Record<string, unknown>) {
    await page.evaluate(([rk, hk, n, list, other]) => {
      const r = JSON.parse(localStorage.getItem(rk as string)!);
      const play = (extra: number) => r.holes.map((h: { par: number }, i: number) => ({ ...h, driver: 1, approach: h.par - 3 + (i < extra ? 1 : 0), putts: 2 }));
      const kept = (list as number[]).map((extra, i) => {
        const date = `2026-09-${String(i + 1).padStart(2, '0')}`;
        return { id: `course-${i}`, endedAt: Date.parse(`${date}T18:00:00`), round: { ...r, date, holes: play(extra), closed: true, ...(other ? { course: other } : {}) } };
      });
      localStorage.setItem(hk as string, JSON.stringify(kept));
      localStorage.setItem(rk as string, JSON.stringify({ ...r, holes: play(n as number), current: r.holes.length - 1, lastEdited: Date.now() }));
    }, [STORAGE_KEY, HISTORY_KEY, over, past, course ?? null] as const);
    await page.reload();
    await showCard(page);
    await page.locator('#finish-round').click();
    await expect(page.locator('#summary')).toBeVisible();
    await page.locator('#summary').evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)));
  }
  const record = (page: Page) => page.locator('#sum-stats > div', { has: page.locator('dt', { hasText: '이 코스' }) });

  test('says the nth round, the best and the average, as the last tile, read as one tile', async ({ page }) => {
    await open(page);
    await finishOnCourse(page, 15, [18, 12, 16]);
    await expect(page.locator('#sum-total')).toHaveText('87');
    await expect(record(page)).toHaveCount(1);
    await expect(record(page).locator('dt')).toHaveText('이 코스 4번째');
    // 90, 84, 88 and this 87: the best 84, the average 87.25 to one place.
    await expect(record(page).locator('dd')).toHaveText('베스트 84평균 87.3');
    await expect(record(page).locator('dd small')).toHaveText('평균 87.3');
    await expect(page.locator('#sum-stats > div').last()).toHaveText('이 코스 4번째베스트 84평균 87.3');
  });

  test('says 새 베스트 when this round beats every kept whole round', async ({ page }) => {
    await open(page);
    await finishOnCourse(page, 15, [18]);
    await expect(record(page).locator('dt')).toHaveText('이 코스 2번째');
    await expect(record(page).locator('dd')).toHaveText('새 베스트평균 88.5');
  });

  test('stays away on a course with no kept round, on another course, and when a hole is not recorded', async ({ page }) => {
    await open(page);
    await finishOnCourse(page, 15, []);
    await expect(page.locator('#sum-stats')).toBeVisible();
    await expect(record(page)).toHaveCount(0);
    await page.getByRole('button', { name: '요약 닫기' }).click();
    await finishOnCourse(page, 15, [12], { id: 'raon', name: '라온', front: '레이크', back: '마운틴' });
    await expect(record(page)).toHaveCount(0);
    await page.getByRole('button', { name: '요약 닫기' }).click();
    await seed(page, { 17: { driver: 0, approach: 0, putts: 0 } }, 17);
    await showCard(page);
    await page.locator('#finish-round').click();
    await page.getByRole('button', { name: '그대로 마치기' }).click();
    await expect(page.locator('#summary')).toBeVisible();
    await expect(page.locator('#sum-count')).toHaveText('17홀만 기록했어요. 기록한 홀만 계산해요');
    await expect(record(page)).toHaveCount(0);
  });

  for (const [width, height] of [[360, 740], [375, 667], [390, 844], [195, 422]] as const) {
    for (const big of [false, true]) {
      test(`stays whole in its tile at ${width}×${height}${big ? ' in 큰 글씨' : ''}`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await page.goto('/');
        await setBig(page, big);
        await page.getByRole('button', { name: '이 코스로 시작' }).click();
        await expect(page.locator('#picker')).toBeHidden();
        await finishOnCourse(page, 15, [18, 12, 16]);
        await record(page).scrollIntoViewIfNeeded();
        const tile = await spanOf(page, '#sum-stats > div:last-child');
        const stats = await spanOf(page, '#sum-stats');
        expect(tile.x, 'inside the tiles').toBeGreaterThanOrEqual(stats.x - 0.5);
        expect(tile.x + tile.width, 'inside the tiles').toBeLessThanOrEqual(stats.x + stats.width + 0.5);
        const out = await page.locator('#sum-stats dt, #sum-stats dd').evaluateAll((list) => list.filter((el) => el.scrollWidth > el.clientWidth + 1).map((el) => el.textContent));
        expect(out, 'every name and value inside its tile').toEqual([]);
        // On a phone every other value stays one line, as before; this one too in normal type.
        if (width > 195) expect((await oneLine(page, '#sum-stats dd')).slice(0, -1), 'the other values one line').not.toContain(false);
        const [single] = await oneLine(page, '#sum-stats > div:last-child dd');
        if (width > 195 && !big) expect(single, 'one line').toBe(true);
        // Where 평균 does not fit beside 베스트, it sits under it, on the value's left edge, inside the tile.
        const dd = await spanOf(page, '#sum-stats > div:last-child dd');
        const small = await spanOf(page, '#sum-stats > div:last-child dd small');
        if (!single) within1px(small.x, dd.x, '평균 under 베스트');
        expect(small.y + small.height, '평균 inside the tile').toBeLessThanOrEqual(tile.y + tile.height + 0.5);
        const tiles = await spansOf(page, '#sum-stats > div');
        for (const t of tiles) for (const u of tiles) if (Math.abs(t.y - u.y) < 1) within1px(t.height, u.height, 'tiles in a row');
        // The same ground and ink as the first tile, whose contrast the summary's contrast test holds.
        const looks = await page.locator('#sum-stats > div').evaluateAll((list) => list.map((el) => [getComputedStyle(el).backgroundColor,
          ...['dt', 'dd', 'dd small'].map((s) => getComputedStyle(el.querySelector(s)!).color)]));
        expect(looks[looks.length - 1]).toEqual(looks[0]);
        expect(await page.locator('#summary').evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
        expect(await sideScroll(page)).toBe(0);
      });
    }
  }
});

// v62 (B27): the past rounds by the month they were played, newest first; each month's heading has its count and the
// average of its whole 18-hole rounds on the heading's line, and the rounds under it say the day without the year.
test.describe('지난 라운드 by month (v62)', () => {
  /** Kept rounds, all par 4 with two putts: `played` holes (18 when not given), the first `over` of them in 5. */
  async function keepRounds(page: Page, rounds: [date: string, over: number, played?: number][]) {
    await page.evaluate(([key, list]) => {
      const value = list.map(([date, over, played = 18], i) => {
        const holes = Array.from({ length: 18 }, (_, h) => (h < played
          ? { par: 4, driver: 1, approach: h < over ? 2 : 1, putts: 2, ob: 0, mulligan: 0 }
          : { par: 4, driver: 0, approach: 0, putts: 0, ob: 0, mulligan: 0 }));
        return { id: `month-${i}`, endedAt: Date.parse(`${date}T18:00:00`), round: { version: 1, date, current: 17, holes } };
      });
      localStorage.setItem(key, JSON.stringify(value));
    }, [HISTORY_KEY, rounds] as const);
    await page.reload();
    await showPast(page);
    await expect(pastItems(page)).toHaveCount(rounds.length);
  }
  const ROUNDS: [string, number, number?][] = [['2026-12-06', 17], ['2027-01-03', 10], ['2026-11-29', 6, 12], ['2026-12-14', 15]];

  test('groups the rounds newest month first, each heading with its count and whole-round average, the days without the year', async ({ page }) => {
    await open(page);
    await keepRounds(page, ROUNDS);
    await expect(page.locator('#history-list h3')).toHaveText(['2027년 1월', '2026년 12월', '2026년 11월']);
    // 89 and 87 in December; November's one round has 12 holes, so no average.
    await expect(page.locator('#history-list .pm-line')).toHaveText(['1라운드 · 평균 82.0', '2라운드 · 평균 88.0', '1라운드']);
    await expect(page.locator('#history-list .past-when')).toHaveText(['1월 3일', '12월 14일', '12월 6일', '11월 29일']);
    await expect(page.locator('#history-list .past-score')).toHaveText(['82타 +10', '87타 +15', '89타 +17', '54타 +6']);
    // Each month a region named by its heading, its rounds its own list; a round still names its whole day.
    const december = page.getByRole('region', { name: '2026년 12월' });
    await expect(december.getByRole('listitem')).toHaveCount(2);
    await expect(december.getByRole('list')).toHaveCount(1);
    await expect(december.locator('.past-item').first()).toHaveAttribute('aria-label', /^2026년 12월 14일 /);
    // A tap still opens the round.
    await december.locator('.past-item').nth(1).click();
    await expect(page.locator('#past')).toBeVisible();
    await expect(page.locator('#past .tot-n')).toHaveText('89타');
  });

  test('takes a round in and out of its month as it is kept and removed', async ({ page }) => {
    await open(page);
    await keepRounds(page, [['2026-12-14', 15]]);
    await expect(page.locator('#history-list .pm-line')).toHaveText(['1라운드 · 평균 87.0']);
    await page.evaluate(([key]) => {
      const list = JSON.parse(localStorage.getItem(key)!);
      list.push({ ...list[0], id: 'month-more', endedAt: list[0].endedAt + 1, round: { ...list[0].round, date: '2026-12-20', holes: list[0].round.holes.map((h: object) => ({ ...h, approach: 1 })) } });
      localStorage.setItem(key, JSON.stringify(list));
    }, [HISTORY_KEY] as const);
    await page.reload();
    await showPast(page);
    await expect(page.locator('#history-list h3')).toHaveText(['2026년 12월']);
    await expect(page.locator('#history-list .pm-line')).toHaveText(['2라운드 · 평균 79.5']);
    await expect(page.locator('#history-list .past-when')).toHaveText(['12월 20일', '12월 14일']);
  });

  for (const [width, height] of [[360, 740], [375, 667], [390, 844], [195, 422]] as const) {
    for (const big of [false, true]) {
      test(`headings on the rows' edges, inside the card, nearer their own rounds, at ${width}×${height}${big ? ' in 큰 글씨' : ''}`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await page.goto('/');
        await setBig(page, big);
        await page.getByRole('button', { name: '이 코스로 시작' }).click();
        await expect(page.locator('#picker')).toBeHidden();
        await keepRounds(page, ROUNDS);
        const list = await spanOf(page, '#history-list');
        const when = await spanOf(page, '#history-list .past-when');
        const meta = await spanOf(page, '#history-list .past-meta');
        const heads = await spansOf(page, '#history-list h3');
        const lines = await spansOf(page, '#history-list .pm-line');
        for (const [i, head] of heads.entries()) {
          const line = lines[i];
          within1px(head.x, when.x, `heading ${i + 1} on the days' left edge`);
          // Beside the heading on its line, on the rows' right edge; under it where the two do not fit, on its left edge.
          if (line.y < head.y + head.height - 1) within1px(line.x + line.width, meta.x + meta.width, `line ${i + 1} on the rows' right edge`);
          else within1px(line.x, head.x, `line ${i + 1} under its heading`);
          for (const [what, s] of [['heading', head], ['line', line]] as const) {
            expect(s.x, `${what} ${i + 1} inside the card`).toBeGreaterThanOrEqual(list.x - 0.5);
            expect(s.x + s.width, `${what} ${i + 1} inside the card`).toBeLessThanOrEqual(list.x + list.width + 0.5);
          }
        }
        if (width > 195) expect(await oneLine(page, '#history-list .pm-line'), 'each line one line').not.toContain(false);
        // Nearer its own first round than the month before's last round.
        const months = await page.locator('#history-list .past-month').evaluateAll((list) => list.map((m) => {
          const head = m.querySelector('.pm-head')!.getBoundingClientRect();
          const rows = [...m.querySelectorAll('li')].map((li) => li.getBoundingClientRect());
          return { top: head.top, bottom: head.bottom, first: rows[0].top, last: rows[rows.length - 1].bottom };
        }));
        for (let i = 1; i < months.length; i++) {
          expect(months[i].first - months[i].bottom, `month ${i + 1} heading nearer its rounds`).toBeLessThan(months[i].top - months[i - 1].last);
        }
        // The rows' own ink: the heading as the day, its line as the course and holes, whose contrast the list's tests hold.
        const ink = await page.evaluate(() => {
          const c = (s: string) => getComputedStyle(document.querySelector(s)!);
          return [c('#history-list h3').color, c('#history-list .past-when').color, c('#history-list .pm-line').color, c('#history-list .past-meta').color,
            c('#history-list h3').fontWeight, c('#history-list .past-when').fontWeight];
        });
        expect(ink[0]).toBe(ink[1]);
        expect(ink[2]).toBe(ink[3]);
        expect(ink[4]).toBe(ink[5]);
        const out = await page.locator('#history-list h3, #history-list .pm-line, #history-list .past-when').evaluateAll((list) => list.filter((el) => el.scrollWidth > el.clientWidth + 1).map((el) => el.textContent));
        expect(out, 'no heading, line or day cut').toEqual([]);
        expect(await sideScroll(page)).toBe(0);
      });
    }
  }
});

// v63 (B6): what the hole took last time on this course, beside its length in 기록's fact row: a plate that is read, not
// pressed, there only when a kept round on the course recorded the hole.
test.describe('지난번, the hole\'s last strokes (v63)', () => {
  /** Kept rounds of par 4s on the default course, all in 4 but for the holes given (by number); 0 leaves a hole empty. */
  async function keepLast(page: Page, rounds: [date: string, strokes: Record<number, number>][]) {
    await page.evaluate(([key, list]) => {
      const value = list.map(([date, given], i) => {
        const holes = Array.from({ length: 18 }, (_, k) => {
          const n = given[k + 1] ?? 4;
          return { par: 4, driver: n ? 1 : 0, approach: n ? n - 3 : 0, putts: n ? 2 : 0, ob: 0, mulligan: 0 };
        });
        return { id: `last-${i}`, endedAt: Date.parse(`${date}T18:00:00`), round: { version: 1, date, current: 17, closed: true, holes } };
      });
      localStorage.setItem(key, JSON.stringify(value));
    }, [HISTORY_KEY, rounds] as const);
    await page.reload();
    await expect(page.locator('#entry')).toBeVisible();
  }
  const plate = (page: Page) => page.locator('#last-time');

  test('says the last strokes on each hole, passing over a round that left it empty, and keeps saying them once the hole is recorded', async ({ page }) => {
    await open(page);
    await expect(plate(page)).toBeHidden();
    await keepLast(page, [['2025-06-01', { 1: 7, 2: 5, 3: 0 }], ['2025-09-01', { 1: 6, 2: 0, 3: 0 }]]);
    await expect(plate(page)).toHaveText('이 홀 지난번 6타');
    // The words are read whole; the eye gets "지난번 6".
    await expect(plate(page).locator('.sr-only')).toHaveText(['이 홀', '타']);
    await tap(page, 'driver');
    await tap(page, 'putts');
    await expect(plate(page)).toHaveText('이 홀 지난번 6타');
    // Hole 2 was left empty in the newest round: the one before it answers. Hole 3 no round recorded: no plate at all.
    await page.locator('#next-hole').click();
    await expect(plate(page)).toHaveText('이 홀 지난번 5타');
    await page.locator('#next-hole').click();
    await expect(page.locator('#hole-n')).toHaveText('3');
    await expect(plate(page)).toBeHidden();
  });

  test('is read, not pressed: no button, no focus, and a press changes nothing in it', async ({ page }) => {
    await open(page);
    await keepLast(page, [['2025-06-01', { 1: 6 }]]);
    expect(await plate(page).evaluate((el) => [el.tagName, (el as HTMLElement).tabIndex, el.closest('button'), el.querySelector('button, a, [tabindex]')])).toEqual(['SPAN', -1, null, null]);
    const face = () => plate(page).evaluate((el) => { const s = getComputedStyle(el); return [s.backgroundImage, s.boxShadow, s.translate, s.cursor]; });
    const before = await face();
    await plate(page).hover();
    await page.mouse.down();
    expect(await face()).toEqual(before);
    await page.mouse.up();
    await expect(page.locator('dialog[open]')).toHaveCount(0);
  });

  test('goes when the round it came from is deleted, without a reload', async ({ page }) => {
    await open(page);
    await keepLast(page, [['2025-06-01', { 1: 6 }]]);
    await expect(plate(page)).toBeVisible();
    await showPast(page);
    await pastItems(page).first().click();
    const asked = accept(page);
    await page.locator('#past-delete').click();
    await asked;
    await page.locator('#tab-entry').click();
    await expect(plate(page)).toBeHidden();
  });

  test('its words read at 4.5:1 on the drawing, in 대비 높게 too', async ({ page }) => {
    for (const contrast of ['no-preference', 'more'] as const) {
      await page.emulateMedia({ contrast });
      await page.goto('/');
      if (contrast === 'no-preference') await page.getByRole('button', { name: '이 코스로 시작' }).click();
      await keepLast(page, [['2025-06-01', { 1: 6 }]]);
      await settled(page);
      for (const r of await contrastOf(page, ['#last-time', '#last-time b'].map((sel) => ({ sel, min: 4.5, unders: OVER_ART })))) {
        expect(r.ratio, `${contrast} ${r.sel}`).not.toBeNull();
        expect(r.ratio!, `${contrast} ${r.sel}`).toBeGreaterThanOrEqual(r.min);
      }
    }
  });

  for (const [width, height] of [[320, 568], [360, 740], [375, 667], [390, 844], [195, 422]] as const) {
    for (const big of [false, true]) {
      test(`stands beside the length in the fact row at ${width}×${height}${big ? ' in 큰 글씨' : ''}, nothing else moved`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await page.goto('/');
        await setBig(page, big);
        await page.getByRole('button', { name: '이 코스로 시작' }).click();
        await expect(page.locator('#picker')).toBeHidden();
        const rest = ['#hole-info', '#dist-btn', '#info-btn', '.hole-nav', '#sheet'];
        const where = () => page.evaluate((list) => list.map((sel) => {
          const r = document.querySelector(sel)!.getBoundingClientRect();
          return [sel, ...[r.x, r.y, r.width, r.height].map((v) => Math.round(v * 10) / 10)];
        }), rest);
        const before = await where();
        // Two figures: the widest it says.
        await keepLast(page, [['2025-06-01', { 1: 12 }]]);
        expect(await where(), 'the row, the switcher and the card stay where they were').toEqual(before);
        expect(await sideScroll(page)).toBe(0);
        if (width === 195) {
          // 200%: the whole fact row steps aside for the capsules.
          await expect(plate(page)).toBeHidden();
          return;
        }
        if (width === 320 && big) {
          // No room beside the hole's picture and the length: 지난번 is the one that steps aside, the length whole.
          await expect(plate(page)).toBeHidden();
          await expect(page.locator('#hole-distance')).toBeVisible();
          return;
        }
        await expect(plate(page)).toBeVisible();
        const [last, meta, info, row] = [await rect(page, '#last-time'), await rect(page, '#meta'), await rect(page, '#info-btn'), await rect(page, '#hole-info')];
        within1px(last.y + last.height / 2, meta.y + meta.height / 2, 'on the length\'s middle');
        within1px(last.height, meta.height, 'as tall as the length');
        within1px(last.x - (meta.x + meta.width), 6, 'the row\'s own gap after the length');
        expect(last.x + last.width, 'clear of 홀 안내').toBeLessThanOrEqual(info.x - 6);
        expect(last.x + last.width, 'inside the row').toBeLessThanOrEqual(row.x + row.width + 0.5);
        expect(await plate(page).evaluate((el) => el.scrollWidth - el.clientWidth), 'its words whole').toBeLessThanOrEqual(0);
        expect(await oneLine(page, '#last-time .lt'), 'on one line').toEqual([true]);
      });
    }
  }
});

// v64 (B23): the summary says which holes the strokes went on, each hole's score against par under its number, a nine a row.
test.describe('the summary\'s holes against par (v64)', () => {
  const OVER = [0, 1, 0, 1, 1, 0, 3, 1, 0, 1, -1, 1, 4, 1, 0, 2, 1, 1];
  const SIGNED = (d: number) => (d > 0 ? `+${d}` : d < 0 ? `−${-d}` : '0');
  const rows = (page: Page) => page.locator('#sum-holes ol');

  /** Finishes the holes given (score against par, null leaves one empty) and opens the summary. */
  async function summaryOf(page: Page, over: (number | null)[]) {
    await page.evaluate(([key, list]) => {
      const r = JSON.parse(localStorage.getItem(key)!);
      r.holes.forEach((x: Record<string, number>, i: number) => {
        const d = list[i];
        if (d === null || d === undefined) return;
        Object.assign(x, { driver: 1, approach: x.par + d - 2, putts: 1 });
      });
      r.current = list.length - 1;
      r.lastEdited = Date.now();
      localStorage.setItem(key, JSON.stringify(r));
    }, [STORAGE_KEY, over] as const);
    await page.reload();
    await expect(page.locator('#entry')).toBeVisible();
    await showCard(page);
    await page.locator('#finish-top').click();
    if (over.includes(null)) await page.locator('#check-finish').click();
    await expect(page.locator('#summary')).toBeVisible();
  }

  test('gives every hole its score against par between where the strokes went and the counts, as the scorecard has them', async ({ page }) => {
    await open(page);
    await summaryOf(page, OVER);
    await expect(rows(page)).toHaveCount(2);
    expect(await page.locator('#sum-holes li:not(.sum) small').allTextContents()).toEqual(OVER.map((_, i) => String(i + 1)));
    expect(await page.locator('#sum-holes li:not(.sum) b').allTextContents()).toEqual(OVER.map(SIGNED));
    const [insight, holes, marks] = [await rect(page, '#sum-insight'), await rect(page, '#sum-holes'), await rect(page, '#sum-marks')];
    expect(holes.y).toBeGreaterThanOrEqual(insight.y + insight.height);
    expect(marks.y).toBeGreaterThanOrEqual(holes.y + holes.height);
    // The scorecard's own columns say the same words: strokes and the golfer's name for them.
    const spoken = await page.locator('#sum-holes li:not(.sum) .sr-only').allTextContents();
    const card = await page.locator('#scorecard [data-hole]').evaluateAll((list) => list.map((el) => el.getAttribute('aria-label')!));
    spoken.forEach((words, i) => expect(card[i]).toContain(words.replace(/^\d+번 홀, /, '')));
    expect(spoken[6]).toMatch(/^7번 홀, \d+타 트리플 보기$/);
    // Each row ends in its nine's total, the scorecard's own sums; no tile says them again.
    const nines = await page.locator('#scorecard .ct-sum .c-score').allTextContents();
    expect(await page.locator('#sum-holes .sum small').allTextContents()).toEqual(nines.map((n) => `${n}타`));
    expect(await page.locator('#sum-holes .sum b').allTextContents()).toEqual(['+7', '+10']);
    expect(await page.locator('#sum-holes .sum .sr-only').allTextContents()).toEqual([`전반 ${nines[0]}타, 파 대비 +7`, `후반 ${nines[1]}타, 파 대비 +10`]);
    await expect(page.locator('#sum-stats dt').filter({ hasText: /전반|후반/ })).toHaveCount(0);
    // Read as two named lists, the figures the eye gets not read twice.
    await expect(rows(page).nth(0)).toHaveAccessibleName('전반 홀별 파 대비');
    await expect(rows(page).nth(1)).toHaveAccessibleName('후반 홀별 파 대비');
    expect(await page.locator('#sum-holes :is(small, b):not([aria-hidden="true"])').count()).toBe(0);
  });

  test('is read, not pressed: a press on a hole leaves the summary open', async ({ page }) => {
    await open(page);
    await summaryOf(page, OVER);
    expect(await page.locator('#sum-holes').locator('button, a, [tabindex], [role="button"]').count()).toBe(0);
    await page.locator('#sum-holes li').nth(6).click();
    await expect(page.locator('#summary')).toBeVisible();
    await expect(page.locator('#card-view')).toBeVisible();
  });

  test('leaves an empty hole blank in its place, a nine with nothing out, and everything out with no hole recorded', async ({ page }) => {
    await open(page);
    await summaryOf(page, [0, null, 2, ...Array.from({ length: 15 }, () => null)]);
    await expect(rows(page)).toHaveCount(1);
    expect(await page.locator('#sum-holes li:not(.sum) b').allTextContents()).toEqual(['0', '', '+2', '', '', '', '', '', '']);
    await expect(page.locator('#sum-holes li .sr-only').nth(1)).toHaveText('2번 홀, 기록 없음');
    await page.locator('#sum-close').click();
    await page.evaluate((key) => {
      const r = JSON.parse(localStorage.getItem(key)!);
      r.holes = r.holes.map((x: { par: number }) => ({ par: x.par, driver: 0, approach: 0, putts: 0, ob: 0, hazard: 0, mulligan: 0 }));
      localStorage.setItem(key, JSON.stringify(r));
    }, STORAGE_KEY);
    await page.reload();
    await showCard(page);
    await page.locator('#finish-round').click();
    if (await page.locator('#check').isVisible()) await page.locator('#check-finish').click();
    await expect(page.locator('#summary')).toBeVisible();
    await expect(page.locator('#sum-holes')).toBeHidden();
  });

  test('its figures read at 4.5:1 on their tile, in 대비 높게 too, and under par is not told by colour alone', async ({ page }) => {
    await open(page);
    await summaryOf(page, OVER);
    await expect(page.locator('#sum-holes li:not(.sum) b').nth(10)).toHaveText('−1');
    for (const contrast of ['no-preference', 'more'] as const) {
      await page.emulateMedia({ contrast });
      await settled(page);
      // A number, a par, one over and one under.
      const sels = ['ol:first-child li:nth-child(1) small', 'ol:first-child li:nth-child(1) b', 'ol:first-child li:nth-child(2) b', 'ol:last-child li:nth-child(2) b'];
      for (const r of await contrastOf(page, sels.map((s) => ({ sel: `#sum-holes ${s}`, min: 4.5 })))) {
        expect(r.ratio, `${contrast} ${r.sel}`).not.toBeNull();
        expect(r.ratio!, `${contrast} ${r.sel}`).toBeGreaterThanOrEqual(r.min);
      }
    }
  });

  for (const [width, height] of [[320, 568], [360, 740], [375, 667], [390, 844], [195, 422]] as const) {
    for (const big of [false, true]) {
      test(`keeps the holes in even columns inside the summary at ${width}×${height}${big ? ' in 큰 글씨' : ''}`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await page.goto('/');
        await setBig(page, big);
        await page.getByRole('button', { name: '이 코스로 시작' }).click();
        await expect(page.locator('#picker')).toBeHidden();
        // Two figures over par: the widest a hole says.
        await summaryOf(page, OVER.map((d, i) => (i === 12 ? 10 : d)));
        expect(await sideScroll(page)).toBe(0);
        const body = page.locator('#sum-body');
        expect(await body.evaluate((el) => el.scrollWidth - el.clientWidth), 'no sideways scroll in the sheet').toBeLessThanOrEqual(0);
        const [insight, marks] = [await rect(page, '#sum-insight'), await rect(page, '#sum-marks')];
        const at = await page.locator('#sum-holes ol').evaluateAll((list) => list.map((ol) => {
          const box = (el: Element) => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; };
          const words = (el: Element) => { const range = document.createRange(); range.selectNodeContents(el); return box(range as unknown as Element); };
          return { row: box(ol), sum: { li: box(ol.querySelector('.sum')!), d: words(ol.querySelector('.sum b')!), n: words(ol.querySelector('.sum small')!) }, holes: [...ol.querySelectorAll('li:not(.sum)')].map((li) => ({ li: box(li), n: words(li.querySelector('small')!), d: words(li.querySelector('b')!) })) };
        }));
        expect(at).toHaveLength(2);
        // 200%: nine columns would be narrower than their figures, so each nine is three by three.
        const columns = width === 195 ? 3 : 9;
        for (const { row, holes } of at) {
          within1px(row.x, insight.x, 'on the line above\'s left edge');
          within1px(row.x + row.w, marks.x + marks.width, 'on the counts\' right edge');
          for (const [k, { li, n, d }] of holes.entries()) {
            within1px(li.w, holes[0].li.w, `column ${k + 1} as wide as the first`);
            within1px(n.x + n.w / 2, li.x + li.w / 2, `number ${k + 1} centred`);
            within1px(d.x + d.w / 2, li.x + li.w / 2, `score ${k + 1} centred`);
            const first = holes[k - (k % columns)];
            // By their middles: a two-figure score is a step smaller, so its box is shorter on the same line.
            within1px(d.y + d.h / 2, first.d.y + first.d.h / 2, `score ${k + 1} on its row's line`);
            if (k % columns) expect(d.x, `score ${k + 1} clear of the one before`).toBeGreaterThanOrEqual(holes[k - 1].d.x + holes[k - 1].d.w + 1);
          }
        }
        for (const { row, sum, holes } of at) {
          expect(sum.li.x + sum.li.w, 'the total inside its row').toBeLessThanOrEqual(row.x + row.w + 0.5);
          for (const words of [sum.n, sum.d]) {
            expect(words.x, 'the total inside its column').toBeGreaterThanOrEqual(sum.li.x);
            expect(words.x + words.w, 'the total inside its column').toBeLessThanOrEqual(sum.li.x + sum.li.w);
          }
          if (columns === 9) {
            within1px(sum.d.y, holes[0].d.y, 'the total on the scores\u2019 line');
            expect(sum.li.x, 'past the last hole').toBeGreaterThanOrEqual(holes[8].d.x + holes[8].d.w + 1);
          }
        }
        // The two rows share their columns, and the round buttons stay on screen whatever scrolls above them.
        at[0].holes.forEach((h, k) => within1px(at[1].holes[k].li.x, h.li.x, `column ${k + 1} under itself`));
        const keep = await rect(page, '#sum-archive');
        expect(keep.y + keep.height).toBeLessThanOrEqual(height + 0.5);
      });
    }
  }

  // The promise the summary has kept since v23, now with every hole on it: nothing to scroll on a short phone.
  for (const [width, height] of [[360, 640], [375, 667], [390, 844]] as const) {
    test(`a whole 18-hole round shows with nothing to scroll at ${width}×${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      await summaryOf(page, OVER);
      await expect(rows(page)).toHaveCount(2);
      expect(await page.locator('#sum-body').evaluate((el) => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(0);
    });
  }
});
