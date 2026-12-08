import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { VERSION_LABEL } from '../src/version';

const ENTRIES = 'quiet-note:entries:v2';
const PAGES = 'quiet-note:pages:v1';
const PREFS = 'quiet-note:prefs:v2';
// Where v1 and v2 kept notes and settings, read once by v3 to fill its own keys.
const OLD_ENTRIES = 'quiet-note:entries:v1';
const OLD_PREFS = 'quiet-note:prefs:v1';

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

/** Takes the console errors a test means to cause (a book that cannot be fetched offline) out of those that fail it. */
function expectErrors(testInfo: unknown, pattern: RegExp) {
  const errors = (testInfo as { pageErrors: string[] }).pageErrors;
  expect(errors.some((e) => pattern.test(e)), `an error like ${pattern}`).toBe(true);
  errors.splice(0, errors.length, ...errors.filter((e) => !pattern.test(e)));
}

const pad = (n: number) => String(n).padStart(2, '0');
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
/** A local date some days before today. */
const daysAgo = (days: number) => {
  const x = new Date();
  x.setHours(12, 0, 0, 0);
  x.setDate(x.getDate() - days);
  return iso(x);
};
const TODAY = () => daysAgo(0);
const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];
const title = (date: string) => {
  const [y, m, d] = date.split('-').map(Number);
  return `${m}월 ${d}일 ${WEEKDAYS[new Date(y, m - 1, d).getDay()]}요일`;
};

/** A note as the app stores it. */
function note(date: string, fields: Partial<Record<'meditation' | 'prayer', string>> & { passage?: unknown } = {}) {
  return { date, passage: null, meditation: '', prayer: '', updatedAt: 1, ...fields };
}
function prayer(name: string, extra: Record<string, unknown> = {}) {
  return { name, kind: 'prayer', memo: '', createdAt: daysAgo(3), status: 'open', answers: [], updatedAt: 1, ...extra };
}

/** Writes stored values, then loads the page on them. */
async function seed(page: Page, values: Record<string, unknown>, path = '/') {
  await page.goto('/');
  await page.evaluate((pairs) => { for (const [k, v] of pairs) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); }, Object.entries(values));
  // Loaded once on them: an unreadable value is copied aside on the first load that reads it. A path that differs only
  // by its hash is a move within the page, so the reload is the one load.
  if (path !== '/') await page.goto(path);
  await page.reload();
}

const stored = (page: Page, key: string) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null'), key);
/** Opens a field to write in: its reading view when it holds words, else the empty field itself, lines and all. */
async function open(page: Page, key: string) {
  const read = page.locator(`#read-${key}`);
  if (await read.isVisible()) await read.click();
  else await page.locator(`#f-${key}`).click();
  await expect(page.locator(`#f-${key}`)).toBeFocused();
}
/** Opens a field of the day's leaf to write in, types, and closes it with 완료. */
async function write(page: Page, key: 'meditation' | 'prayer', text: string) {
  await open(page, key);
  await page.keyboard.type(text);
  await page.locator('#tb-done').click();
  await expect(page.locator(`#f-${key}`)).toBeHidden();
}
/** Picks a book, a chapter, the verses and (when named) the text in the passage sheet, and presses its main key. */
async function choosePassage(page: Page, book: string, chapter: number, from = '', to = '', text?: string) {
  const sheet = page.locator('#passage-sheet');
  await expect(sheet).toBeVisible();
  await sheet.getByRole('button', { name: book, exact: true }).click();
  await sheet.locator('#ps-chapters').getByRole('button', { name: `${chapter}${book === '시편' ? '편' : '장'}`, exact: true }).click();
  await page.locator('#ps-from').fill(from);
  await page.locator('#ps-to').fill(to);
  if (text) await page.locator('#ps-versions').getByRole('radio', { name: text }).click();
  await page.locator('#ps-ok').click();
}

test('opens on today\'s leaf with nothing saved, writes nothing, links back to the site from 메뉴, and loads its fonts', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#top-title')).toHaveText(title(TODAY()));
  await expect(page.locator('#passage-btn')).toHaveText('본문 정하기');
  await expect(page.locator('#tab-day')).toHaveAttribute('aria-current', 'page');
  // No 홈 key on the top bar; the way back to the site is in 메뉴 (AGENTS.md).
  await expect(page.locator('.top a')).toHaveCount(0);
  await page.locator('#menu-btn').click();
  await expect(page.locator('#menu-sheet')).toBeVisible();
  await expect(page.locator('#menu-sheet')).toBeFocused();
  await expect(page.locator('#home-link')).toHaveAttribute('href', '../../');
  await expect(page.locator('#backup-status')).toHaveText('마지막 백업: 없음');
  expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('quiet-note:')))).toEqual([]);
  // The bundled faces, by their status (document.fonts.check() is true even without the font). The serif loads once a
  // passage's verses are on the leaf.
  expect(await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].filter((f) => f.status === 'loaded').map((f) => `${f.family.replace(/["']/g, '')} ${f.weight}`).sort();
  })).toEqual(expect.arrayContaining(['Pretendard 400', 'Pretendard 600']));
});

test('chooses a passage, shows its verses at the head of the leaf, writes 묵상 and 기도, and keeps them over a reload', async ({ page }) => {
  await page.goto('/');
  await page.locator('#passage-btn').click();
  await expect(page.locator('#ps-title')).toHaveText('본문 정하기');
  // 개역한글 is the text unless another is chosen; the sheet asks for the verses, the chapter whole when empty.
  const sheet = page.locator('#passage-sheet');
  await sheet.getByRole('button', { name: '로마서', exact: true }).click();
  await sheet.locator('#ps-chapters').getByRole('button', { name: '5장', exact: true }).click();
  await expect(page.locator('#ps-versions').getByRole('radio')).toHaveText(['개역한글', 'BSB', 'KJV']);
  await expect(page.locator('#ps-versions').getByRole('radio', { name: '개역한글' })).toHaveAttribute('aria-checked', 'true');
  await page.locator('#ps-from').fill('8');
  await page.locator('#ps-ok').click();
  await expect(page.locator('#passage-sheet')).toBeHidden();
  await expect(page.locator('#passage-btn')).toHaveAccessibleName('본문 로마서 5장 8절, 바꾸기');

  // The verse itself, word for word, under the chapter's name; nothing to copy out by hand.
  const words = page.locator('#passage-text');
  await expect(words).toHaveAttribute('lang', 'ko');
  await expect(words).not.toHaveAttribute('aria-busy');
  await expect(page.locator('.ph-title')).toHaveText('로마서 5장');
  await expect(words.locator('.verse')).toHaveCount(1);
  await expect(words.locator('.verse-no')).toHaveText('8');
  await expect(words.locator('.verse-run')).toContainText('우리가 아직 죄인 되었을 때에 그리스도께서 우리를 위하여 죽으심으로 하나님께서 우리에게 대한 자기의 사랑을 확증하셨느니라');
  await expect(page.locator('#text-name')).toHaveText('개역한글');
  // 개역개정 is the society's, so it is read on their page.
  await expect(page.locator('#read-link')).toHaveText('개역개정으로 읽기');
  await expect(page.locator('#read-link')).toHaveAttribute('href', 'https://www.bskorea.or.kr/bible/korbibReadpage.php?version=GAE&book=rom&chap=5&sec=8');
  await expect(page.locator('#read-link')).toHaveAttribute('target', '_blank');
  await expect(page.locator('#read-link')).toHaveAttribute('rel', 'noreferrer noopener');
  expect(await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].map((f) => `${f.family.replace(/["']/g, '')} ${f.weight} ${f.status}`).sort();
  })).toEqual(['Noto Serif KR 400 loaded', 'Pretendard 400 loaded', 'Pretendard 600 loaded']);

  // One field to write whatever was seen, a to-do or anything else, then 기도.
  await expect(page.locator('#lbl-meditation')).toHaveText('묵상');
  await expect(page.locator('#f-seen, #f-todo, #f-verse, #close-todo')).toHaveCount(0);
  await write(page, 'meditation', '먼저 사랑하시는 분\n저녁에 동생에게 먼저 전화하기');
  await write(page, 'prayer', '말이 앞서지 않게');
  await expect(page.locator('#top-status')).toContainText('이 기기에 저장됨');

  await page.reload();
  await expect(page.locator('#read-meditation')).toContainText('먼저 사랑하시는 분');
  await expect(page.locator('#read-meditation')).toContainText('저녁에 동생에게 먼저 전화하기');
  await expect(page.locator('#passage-text .verse-run')).toContainText('우리가 아직 죄인 되었을 때에');
  expect(await stored(page, ENTRIES)).toEqual([{
    date: TODAY(), passage: { book: 'rom', chapter: 5, from: 8, to: null, version: 'krv' },
    meditation: '먼저 사랑하시는 분\n저녁에 동생에게 먼저 전화하기', prayer: '말이 앞서지 않게', updatedAt: expect.any(Number),
  }]);
  // The sheet opens again on what was chosen, and asks nothing new of a range that is one verse.
  await page.locator('#passage-btn').click();
  await expect(page.locator('#ps-picked')).toContainText('로마서 5장');
  await page.locator('#ps-to').fill('8');
  await page.locator('#ps-ok').click();
  expect((await stored(page, ENTRIES))[0].passage).toMatchObject({ from: 8, to: null });
});

test('checks the verses it is given, and takes the passage off with 본문 지우기', async ({ page }) => {
  await page.goto('/');
  await page.locator('#passage-btn').click();
  await choosePassage(page, '요한복음', 3, '', '16');
  await expect(page.locator('#ps-error')).toHaveText('끝 절을 적으려면 첫 절도 적어 주세요.');
  await page.locator('#ps-from').fill('18');
  await page.locator('#ps-ok').click();
  await expect(page.locator('#ps-error')).toHaveText('끝 절은 첫 절과 같거나 뒤여야 해요.');
  await page.locator('#ps-from').fill('0');
  await page.locator('#ps-ok').click();
  await expect(page.locator('#ps-error')).toHaveText('절은 1부터 200까지의 숫자로 적어 주세요.');
  // A verse past the chapter's end, by the text it would be shown in.
  await page.locator('#ps-from').fill('16');
  await page.locator('#ps-to').fill('37');
  await page.locator('#ps-ok').click();
  await expect(page.locator('#ps-error')).toHaveText('이 장은 36절까지예요.');
  await page.locator('#ps-to').fill('21');
  // An English text, kept for the next passage chosen; the society's page still opens on 개역개정.
  await page.locator('#ps-versions').getByRole('radio', { name: 'BSB' }).click();
  await page.locator('#ps-ok').click();
  await expect(page.locator('#passage-btn')).toHaveAccessibleName('본문 요한복음 3장 16~21절, 바꾸기');
  const words = page.locator('#passage-text');
  await expect(words).toHaveAttribute('lang', 'en');
  await expect(words.locator('.verse-no')).toHaveText(['16', '17', '18', '19', '20', '21']);
  await expect(words.locator('.verse-run')).toContainText('For God so loved the world that He gave His one and only Son');
  await expect(page.locator('#text-name')).toHaveText('BSB');
  await expect(page.locator('#read-link')).toHaveAttribute('href', /version=GAE&book=jhn&chap=3&sec=16$/);
  expect(await stored(page, PREFS)).toMatchObject({ version: 'bsb' });
  expect((await stored(page, ENTRIES))[0].passage).toEqual({ book: 'jhn', chapter: 3, from: 16, to: 21, version: 'bsb' });
  // KJV, and a verse BSB leaves out says so in its place.
  await page.locator('#passage-btn').click();
  await expect(page.locator('#ps-versions').getByRole('radio', { name: 'BSB' })).toHaveAttribute('aria-checked', 'true');
  await page.locator('#ps-versions').getByRole('radio', { name: 'KJV' }).click();
  await page.locator('#ps-ok').click();
  await expect(words.locator('.verse-run')).toContainText('For God so loved the world, that he gave his only begotten Son');
  await page.locator('#passage-btn').click();
  await page.locator('#ps-chapter-again').click();
  await page.locator('#ps-book-again').click();
  await choosePassage(page, '마태복음', 17, '20', '21');
  await expect(words.locator('.verse-run')).toContainText('mustard seed');
  await expect(words.locator('.verse-gap')).toHaveCount(0);
  await page.locator('#passage-btn').click();
  await page.locator('#ps-versions').getByRole('radio', { name: 'BSB' }).click();
  await page.locator('#ps-ok').click();
  await expect(words.locator('.verse-no')).toHaveText(['20', '21']);
  await expect(words.locator('.verse-gap')).toHaveText('(이 번역에는 없는 절)');
  // A book of one chapter goes straight to its verses.
  await page.locator('#passage-btn').click();
  await page.locator('#ps-chapter-again').click();
  await page.locator('#ps-book-again').click();
  await page.locator('#passage-sheet').getByRole('button', { name: '유다서', exact: true }).click();
  await expect(page.locator('#ps-step-verse')).toBeVisible();
  await expect(page.locator('#ps-picked')).toContainText('유다서 1장');
  await page.locator('#ps-clear').click();
  await expect(page.locator('#passage-btn')).toHaveText('본문 정하기');
});

test('links a word with [[ and with 링크, and the page it makes lists the notes that link to it', async ({ page }) => {
  await page.goto('/');
  await open(page, 'meditation');
  await page.keyboard.type('오늘은 [[동생과 화해');
  const list = page.locator('#suggest-list');
  await expect(page.locator('#suggest')).toBeVisible();
  await expect(page.locator('#suggest-head')).toHaveText('‘동생과 화해’와 맞는 곳');
  await list.getByRole('option', { name: /‘동생과 화해’ 새 주제로 만들기/ }).click();
  await expect(page.locator('#f-meditation')).toHaveValue('오늘은 [[동생과 화해]]');
  await expect(page.locator('#f-meditation')).toBeFocused();
  await page.keyboard.type(' 생각');
  await page.locator('#tb-done').click();

  // The toolbar's 링크 wraps what is selected.
  await open(page, 'prayer');
  await page.keyboard.type('용서');
  await page.locator('#f-prayer').evaluate((el: HTMLTextAreaElement) => el.setSelectionRange(0, el.value.length));
  await page.locator('#tb-link').click();
  await expect(page.locator('#f-prayer')).toHaveValue('[[용서]]');
  await page.locator('#tb-done').click();

  const link = page.locator('#read-meditation a.wl');
  await expect(link).toHaveText('동생과 화해');
  await link.click();
  await expect(page.locator('#page-name')).toHaveText('동생과 화해');
  await expect(page.locator('#top-title')).toHaveText('주제 페이지');
  await expect(page.locator('#page-linked')).toHaveText('이어진 글 1');
  await expect(page.locator('.view-page .list .item')).toContainText(title(TODAY()).replace(/ \S+요일$/, ''));
  // The excerpt is the field that holds the link, not 묵상 run into 기도.
  await expect(page.locator('.view-page .list .item .snip')).toHaveText('오늘은 동생과 화해 생각');
  // Nothing is stored for a topic until a memo is written on its page.
  expect(await stored(page, PAGES)).toBeNull();
  await open(page, 'memo');
  await page.keyboard.type('먼저 말 걸기');
  await page.locator('#tb-done').click();
  await expect.poll(() => stored(page, PAGES)).toMatchObject([{ name: '동생과 화해', kind: 'topic', memo: '먼저 말 걸기' }]);
  await expect(page.locator('#back-btn')).toBeVisible();
  await page.locator('#back-btn').click();
  await expect(page.locator('#read-prayer a.wl')).toHaveText('용서');

  // A topic already made comes first as [[ is typed again, here over all of 묵상.
  await open(page, 'meditation');
  await page.locator('#f-meditation').evaluate((el: HTMLTextAreaElement) => el.select());
  await page.keyboard.type('[[동생');
  await expect(page.locator('#opt-0')).toContainText('동생과 화해');
  await page.keyboard.press('Enter');
  await expect(page.locator('#f-meditation')).toHaveValue('[[동생과 화해]]');
  await page.locator('#tb-done').click();
});

test('turns a bare reference into a link to its chapter, and 장절 puts one in from the sheet', async ({ page }) => {
  await page.goto('/');
  await write(page, 'meditation', '롬 5:8 을 다시 읽었다');
  const link = page.locator('#read-meditation a.wl');
  await expect(link).toHaveText('롬 5:8');
  await expect(link).toHaveAttribute('href', '#/passage/rom/5');

  await open(page, 'prayer');
  await page.locator('#tb-ref').click();
  await expect(page.locator('#ps-title')).toHaveText('장절 넣기');
  await expect(page.locator('#ps-versions-wrap')).toBeHidden();
  // A reference put in is checked against 개역한글.
  await choosePassage(page, '요한복음', 3, '40');
  await expect(page.locator('#ps-error')).toHaveText('이 장은 36절까지예요.');
  await page.locator('#ps-from').fill('16');
  await page.locator('#ps-ok').click();
  await expect(page.locator('#f-prayer')).toBeFocused();
  await expect(page.locator('#f-prayer')).toHaveValue('요 3:16');
  await page.locator('#tb-done').click();
  await expect(page.locator('#read-prayer a.wl')).toHaveText('요 3:16');

  await link.click();
  await expect(page.locator('#page-name')).toHaveText('로마서 5장');
  await expect(page.locator('#page-linked')).toHaveText('이어진 글 1');
  await expect(page.locator('.view-page a.out')).toHaveAttribute('href', /version=GAE&book=rom&chap=5&sec=1$/);
});

test('carries v1\'s notes over: its three fields as one 묵상, its society code as 개역한글, the v1 keys as they were', async ({ page }) => {
  const v1 = {
    date: TODAY(), passage: { book: 'rom', chapter: 5, from: 8, to: null, version: 'SAENEW' },
    verse: '우리가 아직 죄인 되었을 때에', seen: '먼저 사랑하심', todo: '[[어머니께 전화]]', prayer: '감사', todoDone: 'done', updatedAt: 1,
  };
  const oldPrefs = { version: 'SAENEW', backedUpAt: daysAgo(2), backedUpCount: 1 };
  await seed(page, { [OLD_ENTRIES]: [v1], [OLD_PREFS]: oldPrefs });
  await expect(page.locator('#read-meditation')).toContainText('우리가 아직 죄인 되었을 때에');
  await expect(page.locator('#read-meditation')).toContainText('먼저 사랑하심');
  await expect(page.locator('#read-meditation a.wl')).toHaveText('어머니께 전화');
  await expect(page.locator('#text-name')).toHaveText('개역한글');
  await expect(page.locator('#passage-text .verse-no')).toHaveText('8');
  expect(await stored(page, ENTRIES)).toEqual([{
    date: TODAY(), passage: { book: 'rom', chapter: 5, from: 8, to: null, version: 'krv' },
    meditation: '우리가 아직 죄인 되었을 때에\n\n먼저 사랑하심\n\n[[어머니께 전화]]', prayer: '감사', updatedAt: 1,
  }]);
  expect(await stored(page, PREFS)).toEqual({ version: 'krv', backedUpAt: daysAgo(2), backedUpCount: 1 });
  // Writing on goes to the new keys only; a tab still on v2 finds its own as it left them.
  await open(page, 'prayer');
  await page.locator('#f-prayer').evaluate((el: HTMLTextAreaElement) => el.setSelectionRange(el.value.length, el.value.length));
  await page.keyboard.type(' 또 감사');
  await page.locator('#tb-done').click();
  await expect.poll(async () => (await stored(page, ENTRIES))[0].prayer).toBe('감사 또 감사');
  expect(await stored(page, OLD_ENTRIES)).toEqual([v1]);
  expect(await stored(page, OLD_PREFS)).toEqual(oldPrefs);
  // Once carried, the new keys are read; the old ones are not read again.
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [OLD_ENTRIES, '[]']);
  await page.reload();
  await expect(page.locator('#read-prayer')).toHaveText('감사 또 감사');
});

test('shows the week: the days written and what they linked, and the 7 days before', async ({ page }) => {
  await seed(page, { [ENTRIES]: [
    note(daysAgo(0), { meditation: '[[용서]]는 어렵다', passage: { book: 'rom', chapter: 5, from: 8, to: null, version: 'krv' } }),
    note(daysAgo(1), { meditation: '[[용서]] 구하기' }),
    note(daysAgo(3), { meditation: '롬 5:1 평화\n\n산책' }),
    note(daysAgo(10), { meditation: '지난주 글' }),
  ] });
  await page.locator('#tab-week').click();
  await expect(page.locator('#week-title')).toHaveText('이번 주');
  await expect(page.locator('#tab-week')).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('.toc li')).toHaveCount(7);
  await expect(page.locator('.view-week .meta').first()).toContainText('3일 씀');
  await expect(page.locator('.view-week')).not.toContainText('할 일');
  const tags = page.locator('.view-week .tags a');
  // Two notes each: the tie is broken by the label, and the chapter counts once however many of its verses were met.
  await expect(tags).toHaveText(['로마서 5장', '용서']);
  // The day's row opens that day's leaf.
  await page.locator('.toc a').filter({ hasText: '롬 5:1 평화' }).click();
  await expect(page.locator('#top-title')).toHaveText(title(daysAgo(3)));
  await expect(page.locator('#read-meditation')).toContainText('산책');
  await page.locator('#tab-week').click();
  await page.locator('.week-nav a').first().click();
  await expect(page.locator('#week-title')).toHaveText('지난 7일');
  await expect(page.locator('.view-week .meta').first()).toContainText('1일 씀');
});

test('keeps a prayer list: adds a prayer, writes its answer, and closes it', async ({ page }) => {
  await page.goto('/');
  await page.locator('#tab-prayers').click();
  await page.locator('#prayer-add').click();
  await expect(page.locator('#prayer-error')).toHaveText('이름을 적어 주세요.');
  await page.locator('#prayer-name').fill('2026-12-01');
  await page.locator('#prayer-add').click();
  await expect(page.locator('#prayer-error')).toHaveText('날짜 모양의 이름은 쓸 수 없어요.');
  await page.locator('#prayer-name').fill('이사할 집');
  await page.locator('#prayer-name').press('Enter');
  await expect(page.locator('#toast')).toHaveText('‘이사할 집’ 기도를 더했어요.');
  await expect(page.locator('#prayers-open')).toHaveText('드리는 중 1');
  await page.locator('.view-prayers .item').filter({ hasText: '이사할 집' }).click();
  await expect(page.locator('#page-name')).toHaveText('이사할 집');
  await expect(page.locator('#top-title')).toHaveText('기도 페이지');
  await page.locator('#answer-text').fill('좋은 집을 만났다');
  await page.locator('#answer-add').click();
  await expect(page.locator('#toast')).toHaveText('응답을 적었어요.');
  await expect(page.locator('#answers-title')).toHaveText('응답 1');
  await expect(page.locator('.states').getByRole('button', { name: '응답' })).toHaveAttribute('aria-pressed', 'true');
  await page.locator('.states').getByRole('button', { name: '마침' }).click();
  await expect.poll(() => stored(page, PAGES)).toMatchObject([{ name: '이사할 집', kind: 'prayer', status: 'closed', answers: [{ date: TODAY(), text: '좋은 집을 만났다' }] }]);
  await page.locator('#tab-prayers').click();
  await expect(page.locator('#prayers-closed')).toHaveText('마침 1');
  await expect(page.locator('.view-prayers .item')).toContainText('응답: 좋은 집을 만났다');
  // The same name twice is refused.
  await page.locator('#prayer-name').fill('이사할 집');
  await page.locator('#prayer-add').click();
  await expect(page.locator('#prayer-error')).toHaveText('이미 있는 이름이에요.');
});

test('finds notes that name a page without linking it, and makes the link', async ({ page }) => {
  await seed(page, { [ENTRIES]: [
    note(daysAgo(0), { meditation: '[[용서]]를 생각했다' }),
    note(daysAgo(2), { prayer: '오늘도 용서가 어렵습니다' }),
    // The passage's own words are the Bible's, not the reader's: a passage alone is no mention.
    note(daysAgo(4), { passage: { book: 'luk', chapter: 6, from: 37, to: null, version: 'krv' } }),
  ] }, '/#/page/%EC%9A%A9%EC%84%9C');
  await expect(page.locator('#page-name')).toHaveText('용서');
  await expect(page.locator('#page-linked')).toHaveText('이어진 글 1');
  await expect(page.locator('#page-mentions')).toHaveText('링크 없이 ‘용서’가 나온 글 1');
  await page.getByRole('button', { name: '링크로 바꾸기' }).click();
  await expect(page.locator('#page-linked')).toHaveText('이어진 글 2');
  await expect(page.locator('#page-mentions')).toHaveCount(0);
  await expect.poll(async () => (await stored(page, ENTRIES)).find((e: { date: string }) => e.date === daysAgo(2)).prayer).toBe('오늘도 [[용서]]가 어렵습니다');
});

test('backs up to a file and adds it on another device without replacing anything', async ({ page, browser }) => {
  await seed(page, { [ENTRIES]: [note(TODAY(), { meditation: '[[이사할 집]] 감사' })], [PAGES]: [prayer('이사할 집')] });
  await page.locator('#menu-btn').click();
  await expect(page.locator('#backup-status')).toHaveText('마지막 백업: 없음 · 글 1개가 이 기기에만 있어요');
  await expect(page.locator('#backup-status')).toHaveClass(/warn/);
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#backup-save').click()]);
  expect(download.suggestedFilename()).toBe(`quiet-note-backup-${TODAY()}.json`);
  const file = readFileSync((await download.path())!, 'utf8');
  expect(JSON.parse(file)).toMatchObject({ app: 'quiet-note', version: 2, entries: [{ date: TODAY() }], pages: [{ name: '이사할 집' }] });
  await expect(page.locator('#backup-status')).toHaveText(`마지막 백업: ${TODAY()} (오늘)`);
  await expect(page.locator('#backup-status')).not.toHaveClass(/warn/);
  expect(await stored(page, PREFS)).toMatchObject({ backedUpAt: TODAY(), backedUpCount: 1 });

  const other = await browser.newContext();
  const phone = await other.newPage();
  await phone.goto('/');
  await phone.locator('#menu-btn').click();
  await phone.locator('#backup-file').setInputFiles({ name: 'backup.json', mimeType: 'application/json', buffer: Buffer.from(file) });
  await expect(phone.locator('#toast')).toHaveText('글 1개, 페이지 1개를 더했어요.');
  await phone.locator('#backup-file').setInputFiles({ name: 'backup.json', mimeType: 'application/json', buffer: Buffer.from(file) });
  await expect(phone.locator('#toast')).toHaveText('새로 더할 기록이 없어요.');
  await phone.locator('#backup-file').setInputFiles({ name: 'other.json', mimeType: 'application/json', buffer: Buffer.from('{"app":"other"}') });
  await expect(phone.locator('#toast')).toHaveText('묵상 노트 백업 파일이 아니에요.');
  await phone.locator('#menu-sheet').getByRole('button', { name: '닫기' }).click();
  await expect(phone.locator('#read-meditation a.wl')).toHaveText('이사할 집');
  await other.close();
});

test('exports the notes as an Obsidian vault in a zip', async ({ page }) => {
  await page.goto('/');
  await page.locator('#menu-btn').click();
  await page.locator('#export-zip').click();
  await expect(page.locator('#toast')).toHaveText('내보낼 글이 아직 없어요.');
  await seed(page, { [ENTRIES]: [note(TODAY(), { meditation: '[[용서]] 롬 5:8', passage: { book: 'rom', chapter: 5, from: 8, to: null, version: 'krv' } })], [PAGES]: [prayer('이사할 집')] });
  await page.locator('#menu-btn').click();
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#export-zip').click()]);
  expect(download.suggestedFilename()).toBe(`quiet-note-obsidian-${TODAY()}.zip`);
  await expect(page.locator('#toast')).toHaveText('zip 파일을 저장했어요. 풀어서 옵시디언 보관함에 넣으세요.');
  const zip = readFileSync((await download.path())!);
  expect(zip.subarray(0, 4).toString('latin1')).toBe('PK\u0003\u0004');
  const text = zip.toString('utf8');
  for (const path of [`묵상 노트/daily/${TODAY()}.md`, '묵상 노트/passages/로마서 5장.md', '묵상 노트/prayers/이사할 집.md', '묵상 노트/topics/용서.md']) expect(text, path).toContain(path);
  expect(text).toContain('[[로마서 5장#8절|롬 5:8]]');
});

test('copies an unreadable stored value aside and starts clean', async ({ page }) => {
  await seed(page, { [ENTRIES]: '{broken' });
  await expect(page.locator('.view-day .notice').first()).toContainText('저장된 글을 읽을 수 없어 따로 옮겨 두었어요.');
  expect(await page.evaluate(() => Object.entries(localStorage).filter(([k]) => k.startsWith('quiet-note:corrupt:')).map(([, v]) => v))).toEqual(['{broken']);
  await page.locator('.view-day .notice').first().getByRole('button', { name: '확인' }).click();
  await expect(page.locator('.view-day .notice[role="alert"]')).toHaveCount(0);
  await expect(page.locator('#passage-btn')).toHaveText('본문 정하기');
});

test('asks for a backup file once three notes are kept, and 나중에 puts it away for the visit', async ({ page }) => {
  await seed(page, { [ENTRIES]: [note(daysAgo(0), { meditation: '하나' }), note(daysAgo(1), { meditation: '둘' }), note(daysAgo(2), { meditation: '셋' })] });
  await expect(page.locator('#nudge')).toContainText('글은 이 기기에만 있어요.');
  await page.locator('#nudge-later').click();
  await expect(page.locator('#nudge')).toHaveCount(0);
  await page.reload();
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#nudge-save').click()]);
  expect(download.suggestedFilename()).toBe(`quiet-note-backup-${TODAY()}.json`);
  await expect(page.locator('#nudge')).toHaveCount(0);
  await page.reload();
  await expect(page.locator('#nudge')).toHaveCount(0);
});

test('keeps the home-screen steps in 메뉴, with no line about them on 오늘', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#home-line')).toHaveCount(0);
  await expect(page.locator('#view-day')).not.toContainText('홈 화면');
  await page.locator('#menu-btn').click();
  await page.locator('#home-open').click();
  await expect(page.locator('#home-sheet')).toBeVisible();
  await expect(page.locator('#home-sheet')).toBeFocused();
  await page.locator('#hs-ok').click();
  await expect(page.locator('#home-sheet')).toBeHidden();
  await expect(page.locator('#menu-sheet')).toBeVisible();
  // Nothing is kept for having read them.
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([]);
});

test('follows a note saved in another tab', async ({ page, context }) => {
  await page.goto('/');
  const second = await context.newPage();
  await second.goto('/');
  await write(second, 'meditation', '다른 탭에서 쓴 글');
  await expect.poll(() => stored(page, ENTRIES)).toMatchObject([{ meditation: '다른 탭에서 쓴 글' }]);
  await expect(page.locator('#read-meditation')).toHaveText('다른 탭에서 쓴 글');
  await second.close();
});

test('makes no request outside the page, keeps its CSP, and opens offline after the first visit, 개역한글 and the books read', async ({ page, context, baseURL }, testInfo) => {
  const outside: string[] = [];
  page.on('request', (request) => { if (!request.url().startsWith(baseURL!)) outside.push(request.url()); });
  await page.goto('/');
  await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveAttribute('content', /connect-src 'none'/);
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  // Read once in BSB while online, under the worker, so it keeps the book.
  await page.reload();
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  await page.locator('#passage-btn').click();
  await choosePassage(page, '요한복음', 3, '16', '', 'BSB');
  await expect(page.locator('#passage-text .verse-run')).toContainText('For God so loved the world');

  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('#passage-text .verse-run')).toContainText('For God so loved the world');
  // 개역한글 came with the app, every book of it.
  await page.locator('#passage-btn').click();
  await page.locator('#ps-chapter-again').click();
  await page.locator('#ps-book-again').click();
  await choosePassage(page, '시편', 23, '', '', '개역한글');
  await expect(page.locator('#passage-btn')).toHaveAccessibleName('본문 시편 23편, 바꾸기');
  await expect(page.locator('#passage-text .verse-no')).toHaveCount(6);
  await expect(page.locator('#passage-text .verse-run')).toContainText('여호와는 나의 목자시니 내가 부족함이 없으리로다');
  await write(page, 'meditation', '부족함이 없으리로다');
  // KJV's Psalms were never read here: the leaf says how to have them.
  await page.locator('#passage-btn').click();
  await page.locator('#ps-versions').getByRole('radio', { name: 'KJV' }).click();
  await page.locator('#ps-ok').click();
  await expect(page.locator('#passage-text')).toHaveText('KJV 본문을 받지 못했어요. 인터넷에 연결된 채 한 번 열면 그다음부터는 이 기기에서 바로 보여요.');
  await context.setOffline(false);
  // Chromium names the book's file; WebKit says only that the load failed.
  expectErrors(testInfo, /psa-[\w-]+\.js|Failed to (load|fetch)|Load failed/);
  expect(outside).toEqual([]);
});

for (const size of [{ width: 360, height: 640 }, { width: 390, height: 844 }]) {
  test(`fits a ${size.width}×${size.height} phone: no sideways scroll, 44px keys on screen, fields at 16px or more`, async ({ page }) => {
    await page.setViewportSize(size);
    await seed(page, { [ENTRIES]: [note(daysAgo(1), { meditation: '어제 할 일' }), note(TODAY(), { meditation: '[[아주 긴 주제의 이름이 줄을 넘길 때에도 깨지지 않게]] 롬 5:8', passage: { book: 'psa', chapter: 119, from: 105, to: 112, version: 'krv' } })] });
    await expect(page.locator('#passage-text .verse-no')).toHaveCount(8);
    const sideways = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(await sideways()).toBe(0);
    const keys = await page.locator('.tabbar a, .tabbar button, #passage-btn, #read-link').evaluateAll((els) => els.map((el) => {
      const r = el.getBoundingClientRect();
      return { id: el.id || el.textContent, height: r.height, width: r.width, left: r.left, right: r.right, overflow: el.scrollWidth > el.clientWidth };
    }));
    for (const key of keys) {
      expect(key.height, `${key.id} is a 44px target`).toBeGreaterThanOrEqual(44);
      expect(key.width, `${key.id} is a 44px target`).toBeGreaterThanOrEqual(44);
      expect(key.left).toBeGreaterThanOrEqual(0);
      expect(key.right).toBeLessThanOrEqual(size.width + 0.5);
      expect(key.overflow, `${key.id} text fits`).toBe(false);
    }
    // The tab bar sits on the screen's foot.
    expect(await page.locator('.tabbar').evaluate((el) => Math.round(el.getBoundingClientRect().bottom))).toBe(size.height);
    await page.locator('#passage-btn').click();
    await page.locator('#ps-chapter-again').click();
    await page.locator('#ps-book-again').click();
    const books = await page.locator('#ps-old button, #ps-new button').evaluateAll((els) => els.map((el) => ({ text: el.textContent, height: el.getBoundingClientRect().height, overflow: el.scrollWidth > el.clientWidth })));
    expect(books).toHaveLength(66);
    expect(books.filter((b) => b.height < 44 || b.overflow)).toEqual([]);
    await page.locator('#passage-sheet').getByRole('button', { name: '닫기' }).click();
    // Fields are 16px or more, so iOS does not zoom into them.
    await open(page, 'meditation');
    expect(await page.locator('#f-meditation').evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(16);
    // While writing, the toolbar takes the tab bar's place.
    await expect(page.locator('#toolbar')).toBeVisible();
    await expect(page.locator('.tabbar')).toBeHidden();
    await page.locator('#tb-done').click();
    await expect(page.locator('.tabbar')).toBeVisible();
    await page.locator('#tab-prayers').click();
    expect(await page.locator('#prayer-name').evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(16);
    expect(await sideways()).toBe(0);
  });

  test(`lines up the top bar, the page's words, the verses and the sheets on one column at ${size.width}px`, async ({ page }) => {
    await page.setViewportSize(size);
    await seed(page, { [ENTRIES]: [note(daysAgo(1), { meditation: '어제 본 것' }), note(TODAY(), { meditation: '[[목자]]', passage: { book: 'psa', chapter: 23, from: 1, to: 6, version: 'krv' } })] });
    /** Where an element's words begin and end on their first line. */
    const glyphs = (selector: string) => page.locator(selector).first().evaluate((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const line = range.getClientRects()[0];
      return { left: line.left, right: line.right };
    });
    const near = (a: number, b: number, what: string) => expect(Math.abs(a - b), `${what}: ${a} against ${b}`).toBeLessThan(0.6);
    const column = await page.locator('.view').evaluate((el) => {
      const box = el.getBoundingClientRect();
      return { left: box.left, right: box.right };
    });

    // 오늘: the date on the top bar starts where the page's words start, and the saved time ends where they end.
    near((await glyphs('#top-title')).left, column.left, 'the date on the top bar');
    near((await glyphs('.ph-title')).left, column.left, 'the passage');
    near((await glyphs('#top-status')).right, column.right, 'the saved time');
    // The verses follow the passage's name on its line, not out in the middle of it.
    expect((await glyphs('.ph-verses')).left - (await glyphs('.ph-title')).right).toBeLessThanOrEqual(12);
    // Each verse's words keep the column; its number hangs in the margin before them, on the screen.
    await expect(page.locator('#passage-text .verse')).toHaveCount(6);
    const verses = await page.locator('#passage-text .verse').evaluateAll((els) => els.map((el) => {
      const range = document.createRange();
      range.selectNodeContents(el.lastChild!);
      const no = el.querySelector('.verse-no')!.getBoundingClientRect();
      return { words: range.getClientRects()[0].left, noLeft: no.left, noRight: no.right };
    }));
    for (const verse of verses) {
      near(verse.words, column.left, 'a verse\'s words');
      expect(verse.noRight, 'a verse\'s number before its words').toBeLessThanOrEqual(column.left - 4);
      expect(verse.noLeft, 'a verse\'s number on the screen').toBeGreaterThanOrEqual(0);
    }

    // A page with a way back: the title keeps the column, and the arrow stands just before it, in the margin.
    await page.goto('/#/page/%EB%AA%A9%EC%9E%90');
    const name = await glyphs('.page-name');
    near((await glyphs('#top-title')).left, name.left, 'the page kind on the top bar');
    near(name.left, column.left, 'the page name');
    const arrow = await page.locator('#back-btn path').evaluate((el) => {
      const box = el.getBoundingClientRect();
      return { left: box.left, right: box.right };
    });
    expect(name.left - arrow.right, 'the arrow just before the title').toBeGreaterThanOrEqual(6);
    expect(name.left - arrow.right, 'the arrow just before the title').toBeLessThanOrEqual(12);
    expect(arrow.left, 'the arrow on the screen').toBeGreaterThanOrEqual(0);

    // 이번 주: every day's date stands at the same place, whether the day holds a note or not.
    await page.goto('/#/week');
    const dates = await page.locator('.toc .day > span').evaluateAll((els) => els.map((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      return range.getClientRects()[0].left;
    }));
    expect(dates).toHaveLength(7);
    for (const left of dates) near(left, dates[0], 'a day\'s date');

    // A sheet's words keep the page's column too.
    await page.locator('#menu-btn').click();
    near((await glyphs('#menu-title')).left, column.left, 'the sheet\'s title');
    near((await glyphs('#m-backup')).left, column.left, 'the sheet\'s words');
  });
}

test('opens a sheet with the sheet itself in focus, and closes it with ✕, Escape or a tap outside', async ({ page }) => {
  await page.goto('/');
  await page.locator('#menu-btn').click();
  await expect(page.locator('#menu-sheet')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('#menu-sheet')).toBeHidden();
  await page.locator('#menu-btn').click();
  await page.mouse.click(5, 5);
  await expect(page.locator('#menu-sheet')).toBeHidden();
  await page.locator('#menu-btn').click();
  await page.locator('#about-open').click();
  await expect(page.locator('#version')).toHaveText(VERSION_LABEL);
  await expect(page.locator('#about-sheet a[href="./assets/NotoSerifKR-LICENSE.txt"]')).toBeVisible();
  // 정보 opens over 메뉴, and closing it goes back to 메뉴.
  await page.keyboard.press('Escape');
  await expect(page.locator('#about-sheet')).toBeHidden();
  await expect(page.locator('#menu-sheet')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#menu-sheet')).toBeHidden();
  // Going to another page (the phone's back key) closes the sheet with the page it was opened on.
  await page.locator('#passage-btn').click();
  await expect(page.locator('#passage-sheet')).toBeVisible();
  await page.evaluate(() => { location.hash = '#/prayers'; });
  await expect(page.locator('#passage-sheet')).toBeHidden();
  await expect(page.locator('#prayers-title')).toHaveText('기도');
});
