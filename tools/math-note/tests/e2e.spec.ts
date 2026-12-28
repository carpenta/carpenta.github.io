import { readFileSync } from 'node:fs';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { chapter as primes } from '../src/chapters/01-prime-factorization';
import { plain } from '../src/math';
import { OUTLINE } from '../src/outline';
import { VERSION_LABEL } from '../src/version';

const NOTES = 'math-note:notes:v1';
const PREFS = 'math-note:prefs:v1';
const FIRST = OUTLINE[0].id;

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
const TODAY = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };

/** A note as the app stores it. */
const note = (chapter: string, patch: Record<string, unknown> = {}) => ({ chapter, status: null, understood: '', why: '', wonder: '', kept: [], updatedAt: 1, ...patch });

/** Writes stored values, then loads the page on them. */
async function seed(page: Page, values: Record<string, unknown>, path = '/') {
  await page.goto('/');
  await page.evaluate((pairs) => { for (const [k, v] of pairs) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); }, Object.entries(values));
  if (path !== '/') await page.goto(path);
  await page.reload();
}

const stored = (page: Page, key: string) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null'), key);

/** The lesson's sentence whose English holds these words. */
const sentenceWith = (page: Page, words: string) => page.locator(`.lesson .s[data-en*="${words}"]`).first();

/** A point on an element's first line: a sentence starts partway along a line, after the one before it. */
async function firstLine(target: Locator) {
  await target.scrollIntoViewIfNeeded();
  return target.evaluate((el) => {
    const r = el.getClientRects()[0];
    return { x: r.left + Math.min(12, r.width / 2), y: r.top + r.height / 2 };
  });
}

/** Holds the mouse on an element for `ms`, then lets go. */
async function hold(page: Page, target: Locator, ms: number) {
  const at = await firstLine(target);
  await page.mouse.move(at.x, at.y);
  await page.mouse.down();
  await page.waitForTimeout(ms);
  await page.mouse.up();
}

/** A finger on an element, by pointer events: held for `ms`, moved `drift` pixels on the way. */
async function touch(target: Locator, ms: number, drift = 0) {
  await target.scrollIntoViewIfNeeded();
  await target.evaluate(async (el, { ms, drift }) => {
    const r = el.getClientRects()[0];
    const at = (dx: number) => ({ bubbles: true, cancelable: true, pointerId: 7, isPrimary: true, button: 0, pointerType: 'touch', clientX: r.left + 12 + dx, clientY: r.top + r.height / 2 });
    el.dispatchEvent(new PointerEvent('pointerdown', at(0)));
    await new Promise((done) => setTimeout(done, ms / 2));
    if (drift) el.dispatchEvent(new PointerEvent('pointermove', at(drift)));
    await new Promise((done) => setTimeout(done, ms / 2));
    el.dispatchEvent(new PointerEvent('pointerup', at(drift)));
  }, { ms, drift });
}

const KEPT = primes.sections[0].blocks.flatMap((b) => (b.kind === 'p' ? b.s : [])).find(([en]) => en.includes('**prime number**'))!;

test('opens on the chapters with nothing saved, writes nothing, links back to the site from Menu, and loads its fonts', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#top-title')).toHaveText('Math Note');
  await expect(page.locator('#tab-chapters')).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('.toc a')).toHaveCount(OUTLINE.length);
  await expect(page.locator('.year-head h2')).toHaveText(['Year 1', 'Year 2', 'Year 3']);
  await expect(page.locator('.year-count .meta').first()).toHaveText('0 of 10 understood');
  // No home key on the top bar; the way back to the site is in Menu (AGENTS.md).
  await expect(page.locator('.top a')).toHaveCount(0);
  await page.locator('#menu-btn').click();
  await expect(page.locator('#menu-sheet')).toBeVisible();
  await expect(page.locator('#menu-sheet')).toBeFocused();
  await expect(page.locator('#home-link')).toHaveAttribute('href', '../../');
  await expect(page.locator('#home-link')).toBeVisible();
  await expect(page.locator('#backup-status')).toHaveText('No backup yet.');
  expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('math-note:')))).toEqual([]);
  // The bundled faces, by their status (document.fonts.check() is true even without the font).
  expect(await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].filter((f) => f.status === 'loaded').map((f) => `${f.family.replace(/["']/g, '')} ${f.weight}`).sort();
  })).toEqual(expect.arrayContaining(['Noto Serif KR 400', 'Pretendard 400', 'Pretendard 600']));
});

test('opens a sentence\'s Korean on a long press, not on a short one, and keeps the sentence in the note', async ({ page }) => {
  await page.goto(`/#/c/${FIRST}`);
  await expect(page.locator('#top-title')).toHaveText(`Chapter 1 of ${OUTLINE.length}`);
  const s = sentenceWith(page, '**prime number**');
  await expect(s).toHaveAttribute('data-ko', KEPT[1]);
  // A tap is a tap: no slip.
  await hold(page, s, 150);
  await expect(page.locator('#gloss')).toBeHidden();
  await hold(page, s, 700);
  await expect(page.locator('#gloss')).toBeVisible();
  await expect(s).toHaveClass(/\bon\b/);
  await expect(page.locator('#gloss-ko')).toHaveText(plain(KEPT[1]));
  await expect(page.locator('#gloss-ko')).toHaveAttribute('lang', 'ko');
  // The chapter's key words in the sentence, each with its Korean.
  await expect(page.locator('#gloss-words .gw-en')).toHaveText(['prime number', 'factor']);
  await expect(page.locator('#gloss-words .gw-ko')).toHaveText(['소수', '약수']);
  // Korean shows only in the slip: nowhere else on the page.
  expect(await page.locator('#leaf').evaluate((el) => /[가-힣]/.test(el.innerText))).toBe(false);

  await page.locator('#gloss-keep').click();
  await expect(page.locator('#gloss-keep')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#gloss-keep')).toHaveText('Kept');
  await expect(s).toHaveClass(/\bkept\b/);
  await expect(page.locator('#toast')).toHaveText('Kept in your note.');
  expect(await stored(page, NOTES)).toMatchObject([{ chapter: FIRST, kept: [KEPT[0]] }]);
  await page.keyboard.press('Escape');
  await expect(page.locator('#gloss')).toBeHidden();
  await expect(s).not.toHaveClass(/\bon\b/);

  await page.reload();
  await expect(sentenceWith(page, '**prime number**')).toHaveClass(/\bkept\b/);
  await page.locator('.lesson-foot .btn.primary').click();
  await expect(page).toHaveURL(new RegExp(`#/c/${FIRST}/note$`));
  await expect(page.locator('.kept-list li')).toHaveCount(1);
  await expect(page.locator('.kept-list .s')).toHaveAttribute('data-ko', KEPT[1]);
  await page.locator('.kept-list').getByRole('button', { name: 'Remove this sentence' }).click();
  await expect(page.locator('.kept-list')).toHaveCount(0);
  await expect.poll(() => stored(page, NOTES)).toEqual([]);
});

test('opens the slip for a finger held still, not for one that moves to scroll, and a long press on a chapter does not open it', async ({ page }) => {
  await page.goto(`/#/c/${FIRST}`);
  const s = sentenceWith(page, '**prime number**');
  await touch(s, 700, 30);
  await expect(page.locator('#gloss')).toBeHidden();
  await touch(s, 700);
  await expect(page.locator('#gloss')).toBeVisible();
  // A tap outside the slip closes it.
  await page.locator('.lesson-title').click();
  await expect(page.locator('#gloss')).toBeHidden();

  // On the chapters, a tap opens the chapter; a long press on its title reads the title and stays.
  await page.goto('/');
  const title = page.locator('.toc a').first().locator('.s');
  await hold(page, title, 700);
  await expect(page.locator('#gloss-ko')).toHaveText(plain(OUTLINE[0].title[1]));
  await expect(page.locator('#gloss-keep')).toBeHidden();
  await expect(page).toHaveURL(/\/#?\/?$/);
  await page.keyboard.press('Escape');
  await page.locator('.toc a').nth(1).click();
  await expect(page).toHaveURL(new RegExp(`#/c/${OUTLINE[1].id}$`));
});

test.describe('on a touch screen', () => {
  test.use({ hasTouch: true });

  test('opens the slip for a real finger held on a sentence', async ({ page, browserName }) => {
    await page.goto(`/#/c/${FIRST}`);
    const s = sentenceWith(page, '**prime number**');
    const at = await firstLine(s);
    if (browserName === 'chromium') {
      // A real touch, through the browser's input pipeline: the press is held, with no click and no menu after it.
      const client = await page.context().newCDPSession(page);
      await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: at.x, y: at.y }] });
      await page.waitForTimeout(700);
      await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } else {
      await touch(s, 700);
    }
    await expect(page.locator('#gloss')).toBeVisible();
    await expect(page.locator('#gloss-ko')).toHaveText(plain(KEPT[1]));
    await expect(page).toHaveURL(new RegExp(`#/c/${FIRST}$`));
  });
});

test('reads by keyboard: the arrow keys move from sentence to sentence, Enter opens the slip and Escape closes it', async ({ page }) => {
  await page.goto(`/#/c/${FIRST}`);
  const all = page.locator('.lesson .s');
  // One stop for the sentences: the first holds it.
  await expect(all.first()).toHaveAttribute('tabindex', '0');
  await all.first().focus();
  await page.keyboard.press('ArrowDown');
  await expect(all.nth(1)).toBeFocused();
  await expect(all.nth(1)).toHaveAttribute('tabindex', '0');
  await expect(all.first()).toHaveAttribute('tabindex', '-1');
  await page.keyboard.press('Enter');
  await expect(page.locator('#gloss')).toBeVisible();
  await expect(page.locator('#gloss')).toBeFocused();
  await expect(page.locator('#gloss-ko')).toHaveText(plain(await all.nth(1).getAttribute('data-ko') ?? ''));
  await page.keyboard.press('Escape');
  await expect(page.locator('#gloss')).toBeHidden();
  await expect(all.nth(1)).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(all.first()).toBeFocused();
});

test('shows a check\'s answer only when asked', async ({ page }) => {
  await page.goto(`/#/c/${FIRST}`);
  const check = page.locator('.check').first();
  const button = check.getByRole('button', { name: 'Show answer' });
  await expect(check.locator('.answer')).toBeHidden();
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await button.click();
  await expect(check.locator('.answer')).toBeVisible();
  await expect(check.getByRole('button', { name: 'Hide answer' })).toHaveAttribute('aria-expanded', 'true');
});

test('writes a note: where I am, three fields in my own words, kept over a reload and listed in My notes', async ({ page }) => {
  await page.goto(`/#/c/${FIRST}/note`);
  await expect(page.locator('#top-title')).toHaveText('My note, chapter 1');
  await page.getByRole('button', { name: 'Reading' }).click();
  await expect(page.getByRole('button', { name: 'Reading' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: 'Not yet' })).toHaveAttribute('aria-pressed', 'false');
  await page.locator('#f-understood').fill('Every number above 1 splits into primes one way only.\n60 = 2 x 2 x 3 x 5');
  await page.locator('#f-why').fill('If 1 were prime, the list would never end.');
  await page.locator('#f-wonder').fill('Why does the square root test work?');
  await expect.poll(() => stored(page, NOTES)).toMatchObject([{ chapter: FIRST, status: 'reading', why: 'If 1 were prime, the list would never end.' }]);
  await expect(page.locator('#top-status')).toHaveText(/^Saved \d\d:\d\d$/);
  // The field grows with its words: no inner scroll.
  expect(await page.locator('#f-understood').evaluate((el) => el.scrollHeight <= el.clientHeight + 1)).toBe(true);

  await page.reload();
  await expect(page.locator('#f-understood')).toHaveValue('Every number above 1 splits into primes one way only.\n60 = 2 x 2 x 3 x 5');
  await expect(page.locator('#f-wonder')).toHaveValue('Why does the square root test work?');
  await page.getByRole('button', { name: 'Got it' }).click();

  await page.locator('#tab-chapters').click();
  const row = page.locator(`.toc a[href="#/c/${FIRST}"]`);
  await expect(row.locator('.sq')).toHaveAttribute('data-state', 'understood');
  await expect(row.locator('.pen')).toHaveCount(1);
  await expect(page.locator('.year-count .meta').first()).toHaveText('1 of 10 understood');

  await page.locator('#tab-notes').click();
  await expect(page.locator('.note-row')).toHaveCount(1);
  await expect(page.locator('.note-row .n-line')).toHaveText('Every number above 1 splits into primes one way only.');
  await page.locator('.note-row').click();
  await expect(page).toHaveURL(new RegExp(`#/c/${FIRST}/note$`));
});

test('keeps the place: Continue on the chapters, and the next and previous chapter at a lesson\'s foot', async ({ page }) => {
  await page.goto(`/#/c/${OUTLINE[1].id}`);
  await expect.poll(() => stored(page, PREFS)).toMatchObject({ last: OUTLINE[1].id });
  await page.locator('#tab-chapters').click();
  await expect(page.locator('.continue')).toHaveAttribute('href', `#/c/${OUTLINE[1].id}`);
  await expect(page.locator('.continue .c-title')).toHaveText(OUTLINE[1].title[0]);
  await page.locator('.continue').click();
  await page.locator('.pager .next').click();
  await expect(page).toHaveURL(new RegExp(`#/c/${OUTLINE[2].id}$`));
  await page.locator('.pager .prev').click();
  await expect(page).toHaveURL(new RegExp(`#/c/${OUTLINE[1].id}$`));
  // The top bar's way back goes where the reader came from.
  await page.locator('#back-btn').click();
  await expect(page).toHaveURL(new RegExp(`#/c/${OUTLINE[2].id}$`));
});

test('lists the key words by year, each read in Korean on a long press', async ({ page }) => {
  await page.goto('/#/words/3');
  await expect(page.locator('.years a[aria-current="page"]')).toHaveText('Year 3');
  await expect(page.locator('.word-group')).toHaveCount(OUTLINE.filter((e) => e.year === 3).length);
  const word = page.locator('.word-group .terms .s').first();
  await hold(page, word, 700);
  await expect(page.locator('#gloss-ko')).toHaveText(plain(await word.getAttribute('data-ko') ?? ''));
  await expect(page.locator('#gloss-keep')).toBeHidden();
});

test('backs up to a file and adds it on another device without replacing anything', async ({ page, browser }) => {
  await seed(page, { [NOTES]: [note(FIRST, { understood: 'Primes are building blocks.', kept: [KEPT[0]] })] });
  await page.locator('#menu-btn').click();
  await expect(page.locator('#backup-status')).toHaveText('No backup yet. 1 note only on this phone.');
  await expect(page.locator('#backup-status')).toHaveClass(/warn/);
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#backup-save').click()]);
  expect(download.suggestedFilename()).toBe(`math-note-backup-${TODAY()}.json`);
  const file = readFileSync((await download.path())!, 'utf8');
  expect(JSON.parse(file)).toMatchObject({ app: 'math-note', version: 1, notes: [{ chapter: FIRST, understood: 'Primes are building blocks.' }] });
  await expect(page.locator('#backup-status')).toHaveText(`Last backup today (${TODAY()}).`);
  await expect(page.locator('#backup-status')).not.toHaveClass(/warn/);
  expect(await stored(page, PREFS)).toMatchObject({ backedUpAt: TODAY(), backedUpCount: 1 });

  const other = await browser.newContext();
  const phone = await other.newPage();
  await phone.goto('/');
  await phone.locator('#menu-btn').click();
  await phone.locator('#backup-file').setInputFiles({ name: 'backup.json', mimeType: 'application/json', buffer: Buffer.from(file) });
  await expect(phone.locator('#toast')).toHaveText('Added 1 note.');
  await phone.locator('#backup-file').setInputFiles({ name: 'backup.json', mimeType: 'application/json', buffer: Buffer.from(file) });
  await expect(phone.locator('#toast')).toHaveText('Nothing new to add.');
  await phone.locator('#backup-file').setInputFiles({ name: 'other.json', mimeType: 'application/json', buffer: Buffer.from('{"app":"other"}') });
  await expect(phone.locator('#toast')).toHaveText('This is not a Math Note backup file.');
  await phone.locator('#menu-sheet').getByRole('button', { name: 'Close' }).click();
  await phone.locator('#tab-notes').click();
  await expect(phone.locator('.note-row .n-line')).toHaveText('Primes are building blocks.');
  await other.close();
});

test('copies an unreadable stored value aside and starts clean', async ({ page }) => {
  await seed(page, { [NOTES]: '{broken' });
  await expect(page.locator('.notice[role="alert"]')).toContainText('Your saved notes could not be read, so they were set aside on this device.');
  expect(await page.evaluate(() => Object.entries(localStorage).filter(([k]) => k.startsWith('math-note:corrupt:')).map(([, v]) => v))).toEqual(['{broken']);
  await page.goto(`/#/c/${FIRST}/note`);
  await page.locator('#f-wonder').fill('A fresh start.');
  await expect.poll(() => stored(page, NOTES)).toMatchObject([{ wonder: 'A fresh start.' }]);
});

test('asks for a backup file once two notes are on the phone alone, and Not now puts it away for the visit', async ({ page }) => {
  await seed(page, { [NOTES]: [note(OUTLINE[0].id, { why: 'one' }), note(OUTLINE[1].id, { why: 'two' })] });
  const card = page.getByRole('region', { name: 'Backup' });
  await expect(card).toContainText('Your notes live only in this browser.');
  await card.getByRole('button', { name: 'Not now' }).click();
  await expect(card).toHaveCount(0);
  await page.locator('#tab-notes').click();
  await page.locator('#tab-chapters').click();
  await expect(card).toHaveCount(0);
  await page.reload();
  const [download] = await Promise.all([page.waitForEvent('download'), card.getByRole('button', { name: 'Save backup file' }).click()]);
  expect(download.suggestedFilename()).toBe(`math-note-backup-${TODAY()}.json`);
  await expect(card).toHaveCount(0);
  await page.reload();
  await expect(card).toHaveCount(0);
});

test('makes no request outside the page, keeps nothing but its notes, and opens offline after the first visit', async ({ page, context, baseURL }) => {
  const outside: string[] = [];
  page.on('request', (request) => { if (!request.url().startsWith(baseURL!)) outside.push(request.url()); });
  await page.goto('/');
  await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveAttribute('content', /connect-src 'none'/);
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('#top-title')).toHaveText('Math Note');
  await page.locator(`.toc a[href="#/c/${FIRST}"]`).click();
  await hold(page, sentenceWith(page, '**prime number**'), 700);
  await expect(page.locator('#gloss-ko')).toHaveText(plain(KEPT[1]));
  await page.locator('#gloss-keep').click();
  await context.setOffline(false);
  expect(outside).toEqual([]);
  // The notes live in localStorage under math-note:, and nowhere else.
  expect(await page.evaluate(async () => ({
    keys: Object.keys(localStorage).sort(),
    session: sessionStorage.length,
    cookie: document.cookie,
    databases: (await indexedDB.databases?.())?.length ?? 0,
  }))).toEqual({ keys: [NOTES, PREFS], session: 0, cookie: '', databases: 0 });
});

test('draws every chapter\'s figures, and every sentence holds its Korean', async ({ page }) => {
  await page.goto('/');
  for (const entry of OUTLINE) {
    await page.evaluate((id) => { location.hash = `#/c/${id}`; }, entry.id);
    await expect(page.locator('.lesson-title')).toHaveText(entry.title[0]);
    const report = await page.locator('.lesson').evaluate((el) => ({
      broken: el.querySelectorAll('.fig parsererror').length,
      empty: [...el.querySelectorAll('.fig svg')].filter((svg) => svg.childElementCount === 0 || svg.getBoundingClientRect().width === 0).length,
      unread: [...el.querySelectorAll<HTMLElement>('.s')].filter((s) => !s.dataset.ko || !/[가-힣]/.test(s.dataset.ko)).length,
    }));
    expect(report, entry.id).toEqual({ broken: 0, empty: 0, unread: 0 });
  }
});

for (const size of [{ width: 360, height: 640 }, { width: 390, height: 844 }]) {
  test(`fits a ${size.width}×${size.height} phone: no sideways scroll on any page, 44px keys, fields at 16px or more`, async ({ page }) => {
    await page.setViewportSize(size);
    await seed(page, { [NOTES]: [note(FIRST, { status: 'reading', understood: 'A very long first line that goes on and on to see that the list of notes cuts it off instead of spilling sideways.', kept: [KEPT[0]] })], [PREFS]: { last: FIRST, backedUpAt: null } });
    const sideways = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    const targets = async (selector: string) => {
      // The page draws on the route change after a click; measure once it is there (evaluateAll does not wait).
      await expect(page.locator(selector).first()).toBeVisible();
      const keys = await page.locator(selector).evaluateAll((els) => els.filter((el) => (el as HTMLElement).offsetParent !== null).map((el) => {
        const r = el.getBoundingClientRect();
        return { id: el.id || el.textContent?.trim().slice(0, 30), height: r.height, width: r.width, left: r.left, right: r.right, overflow: el.scrollWidth > el.clientWidth + 1 };
      }));
      expect(keys.length, selector).toBeGreaterThan(0);
      for (const key of keys) {
        expect(key.height, `${key.id} is a 44px target`).toBeGreaterThanOrEqual(44);
        expect(key.width, `${key.id} is a 44px target`).toBeGreaterThanOrEqual(44);
        expect(key.left).toBeGreaterThanOrEqual(0);
        expect(key.right).toBeLessThanOrEqual(size.width + 0.5);
        expect(key.overflow, `${key.id} text fits`).toBe(false);
      }
    };

    expect(await sideways()).toBe(0);
    await targets('.tabbar a, .tabbar button, .toc a, .continue');
    // The tab bar sits on the screen's foot.
    expect(await page.locator('.tabbar').evaluate((el) => Math.round(el.getBoundingClientRect().bottom))).toBe(size.height);

    // Every lesson, its answers open, fits the width: long math stays inside the column.
    for (const entry of OUTLINE) {
      await page.evaluate((id) => { location.hash = `#/c/${id}`; }, entry.id);
      await expect(page.locator('.lesson-title')).toHaveText(entry.title[0]);
      for (const button of await page.locator('.show-answer').all()) await button.click();
      expect(await sideways(), entry.id).toBe(0);
      const wide = await page.locator('.lesson').evaluate((el) => {
        const column = el.getBoundingClientRect();
        return [...el.querySelectorAll('.m, .fig svg, .math p, .terms li')].filter((m) => {
          const r = m.getBoundingClientRect();
          return r.width > 0 && (r.left < column.left - 0.5 || r.right > column.right + 0.5);
        }).map((m) => m.textContent?.slice(0, 40));
      });
      expect(wide, entry.id).toEqual([]);
    }
    await page.evaluate((id) => { location.hash = `#/c/${id}`; }, FIRST);
    await targets('.show-answer, .pager a, .sources a, .lesson-foot .btn');
    await hold(page, sentenceWith(page, '**prime number**'), 700);
    await targets('.gloss-btn');
    expect(await sideways()).toBe(0);
    await page.keyboard.press('Escape');

    await page.locator('.lesson-foot .btn.primary').click();
    await targets('.state, .kept-list .icon-btn');
    for (const id of ['#f-understood', '#f-why', '#f-wonder']) expect(await page.locator(id).evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(16);
    expect(await sideways()).toBe(0);
    await page.locator('#tab-notes').click();
    await targets('.note-row');
    expect(await sideways()).toBe(0);
    await page.locator('#tab-words').click();
    await targets('.years a');
    expect(await sideways()).toBe(0);
    await page.locator('#menu-btn').click();
    await targets('#menu-sheet .btn, #menu-sheet .icon-btn');
  });

  test(`lines up the top bar, the leaf's words, the slip and the sheets on one column at ${size.width}px`, async ({ page }) => {
    await page.setViewportSize(size);
    await seed(page, { [NOTES]: [note(FIRST, { why: 'Because.', updatedAt: Date.now() })] }, `/#/c/${FIRST}/note`);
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

    // A note: the top bar's title starts where the leaf's words start, and the saved time ends where they end.
    near((await glyphs('#top-title')).left, column.left, 'the title on the top bar');
    near((await glyphs('.lesson-title')).left, column.left, 'the chapter title');
    near((await glyphs('#top-status')).right, column.right, 'the saved time');
    // The arrow back stands just before the title, on the leaf's edge.
    const arrow = await page.locator('#back-btn path').evaluate((el) => {
      const box = el.getBoundingClientRect();
      return { left: box.left, right: box.right };
    });
    const leafLeft = await page.locator('.leaf').evaluate((el) => el.getBoundingClientRect().left);
    expect(column.left - arrow.right, 'the arrow just before the title').toBeGreaterThanOrEqual(6);
    expect(column.left - arrow.right, 'the arrow just before the title').toBeLessThanOrEqual(14);
    expect(Math.abs(arrow.left - leafLeft), 'the arrow on the leaf\'s edge').toBeLessThanOrEqual(4);
    // The three status keys share the column's width.
    const states = await page.locator('.state').evaluateAll((els) => els.map((el) => el.getBoundingClientRect()).map((r) => ({ left: r.left, right: r.right })));
    near(states[0].left, column.left, 'the first status key');
    near(states[2].right, column.right, 'the last status key');

    // A lesson: its title, sections and the slip's Korean on the same column.
    await page.getByRole('link', { name: 'Back to the lesson' }).click();
    near((await glyphs('.lesson-title')).left, column.left, 'the lesson title');
    near(await page.locator('.big-idea').evaluate((el) => el.getBoundingClientRect().left), column.left, 'the big idea\'s box');
    near((await glyphs('.part-title')).left, column.left, 'a section title');
    await hold(page, sentenceWith(page, '**prime number**'), 700);
    near((await glyphs('#gloss-ko')).left, column.left, 'the slip\'s Korean');
    // The slip's arrow points into the sentence held.
    const slip = await page.locator('#gloss').evaluate((el) => {
      const box = el.getBoundingClientRect();
      return { left: box.left, right: box.right, arrow: parseFloat(getComputedStyle(el).getPropertyValue('--arrow-x')) };
    });
    expect(slip.left).toBeGreaterThanOrEqual(0);
    expect(slip.right).toBeLessThanOrEqual(size.width);
    const held = await sentenceWith(page, '**prime number**').evaluate((el) => [...el.getClientRects()].map((r) => ({ left: r.left, right: r.right })));
    expect(held.some((r) => slip.left + slip.arrow >= r.left - 1 && slip.left + slip.arrow <= r.right + 1), 'the arrow over the sentence').toBe(true);
    await page.keyboard.press('Escape');

    // The chapters: each title starts in one column, after its number.
    await page.locator('#tab-chapters').click();
    near((await glyphs('.book-title')).left, column.left, 'the book title');
    const titles = await page.locator('.toc .ch-title').evaluateAll((els) => els.map((el) => el.getBoundingClientRect().left));
    for (const left of titles) near(left, titles[0], 'a chapter title');
    const marks = await page.locator('.toc .marks').evaluateAll((els) => els.map((el) => el.getBoundingClientRect().right));
    for (const right of marks) near(right, column.right, 'a chapter\'s square');

    // A sheet's words keep the leaf's column too.
    await page.locator('#menu-btn').click();
    near((await glyphs('#menu-title')).left, column.left, 'the sheet\'s title');
    near((await glyphs('#m-backup')).left, column.left, 'the sheet\'s words');
  });
}

test('opens a sheet with the sheet itself in focus, closes it with its button, Escape or a tap outside, and credits the sources', async ({ page }) => {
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
  const im = page.locator('#credits a', { hasText: 'IM K–12 Math' });
  await expect(im).toHaveAttribute('target', '_blank');
  await expect(im).toHaveAttribute('rel', 'noreferrer noopener');
  await expect(page.locator('#credits')).toContainText('licensed under CC BY 4.0');
  // About opens over Menu, and closing it goes back to Menu.
  await page.keyboard.press('Escape');
  await expect(page.locator('#about-sheet')).toBeHidden();
  await expect(page.locator('#menu-sheet')).toBeVisible();
  await page.locator('#home-open').click();
  await page.locator('#hs-ok').click();
  await expect(page.locator('#home-sheet')).toBeHidden();
  await page.locator('#menu-sheet').getByRole('button', { name: 'Close' }).click();
  await expect(page.locator('#menu-sheet')).toBeHidden();
  // A lesson's sources open in a new tab told nothing of the page.
  await page.goto(`/#/c/${FIRST}`);
  for (const link of await page.locator('.sources a').all()) {
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noreferrer noopener');
    await expect(link).toHaveAttribute('href', /^https:\/\//);
  }
});
