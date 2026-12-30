import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

const KEY = 'inner-practice:records:v1';

// Any console error or uncaught exception (CSP violations are reported as console errors) fails the test.
const errors = new Map<string, string[]>();
test.beforeEach(async ({ page }, info) => {
  const list: string[] = [];
  errors.set(info.testId, list);
  page.on('console', (m) => { if (m.type() === 'error') list.push(m.text()); });
  page.on('pageerror', (e) => list.push(e.message));
});
test.afterEach(async ({}, info) => { expect(errors.get(info.testId)).toEqual([]); });

const at = (page: Page, day: string, time: string) => page.clock.setFixedTime(new Date(`${day}T${time}:00+09:00`));
const tap = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click();
const heading = (page: Page) => page.locator('h1');
const stored = (page: Page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null'), KEY);
async function seed(page: Page, records: unknown): Promise<void> {
  await page.goto('/');
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify(records)] as const);
  await page.reload();
}

test('three days of mornings and evenings, and the first sentence comes back on the fourth', async ({ page }) => {
  await at(page, '2026-12-30', '07:30');
  await page.goto('/');
  await expect(heading(page)).toHaveText('오늘 하루를 준비해요');
  expect(await page.evaluate(() => localStorage.length)).toBe(0);

  await tap(page, '아침 기록 쓰기');
  await tap(page, '다음');
  await expect(page.getByRole('alert')).toHaveText('한 가지만 적어 주세요.');
  await page.locator('#do').fill('질문에 천천히 답하기');
  await expect(page.locator('#state')).toHaveText('저장됨');
  await tap(page, '다음');
  await page.locator('#shake').fill('답을 모르는 질문을 받았을 때');
  await tap(page, '다음');
  await expect(page.locator('.card')).toContainText('답을 모르는 질문을 받았을 때');
  await page.locator('#then').fill('숨을 한 번 쉬기');
  await tap(page, '마치기');
  await expect(heading(page)).toHaveText('질문에 천천히 답하기');
  await expect(page.locator('.plan')).toContainText('숨을 한 번 쉬기');

  await at(page, '2026-12-31', '00:40'); // After midnight, still the 30th.
  await page.reload();
  await expect(page.locator('#bar')).toContainText('12월 30일 수요일');
  await tap(page, '저녁 기록 쓰기');
  await tap(page, '최선을 다했다');
  await tap(page, '다음');
  await expect(page.locator('.card')).toContainText('답을 모르는 질문을 받았을 때');
  await page.locator('#when').fill('예산 질문에 답하지 못했다');
  await tap(page, '다음');
  await page.locator('#thought').fill('준비를 덜 했다고 생각하겠지');
  await tap(page, '불안');
  await tap(page, '다음');
  await tap(page, '남들이 나를 어떻게 볼까 봐');
  await tap(page, '다음');
  await expect(page.locator('.card')).toContainText('숨을 한 번 쉬기'); // The morning's own plan.
  await page.locator('#did').fill('확인해서 알려 주겠다고 했다');
  await tap(page, '다음');
  await tap(page, '마치기');
  await expect(page.getByRole('alert')).toContainText('한 문장만 적으면');
  await page.locator('#learned').fill('모른다고 말해도 대화는 이어진다');
  await page.locator('#next').fill('예산 자료 정리하기');
  await tap(page, '마치기');
  await expect(heading(page)).toHaveText('오늘 기록을 마쳤어요');
  expect(Object.keys((await stored(page)).days)).toEqual(['2026-12-30']);

  await at(page, '2026-12-31', '08:00');
  await page.reload();
  await expect(page.locator('.card')).toContainText('예산 자료 정리하기');
  await at(page, '2026-12-31', '21:00');
  await page.reload();
  await tap(page, '저녁 기록 쓰기');
  await page.getByRole('button', { name: '어제 정한 행동 예산 자료 정리하기' }).click();
  expect((await stored(page)).days['2026-12-31'].pm.four).toEqual([5]);
  await tap(page, '다음');
  await tap(page, '오늘은 없었어요');
  await expect(page.locator('#bar')).toContainText('2/3');
  await page.locator('#good').fill('한 시간 동안 자료만 읽었다');
  await tap(page, '다음');
  await page.locator('#learned').fill('메신저를 끄면 한 시간이 길다');
  await tap(page, '마치기');

  await at(page, '2027-01-02', '08:00');
  await page.reload();
  const again = page.locator('#again');
  await expect(again).toContainText('모른다고 말해도 대화는 이어진다');
  await tap(page, '고쳐 쓰기');
  await page.locator('#newsay').fill('모른다고 말하면 확인할 시간을 얻는다');
  await tap(page, '고친 문장 저장');
  await expect(again).toHaveCount(0);

  await page.locator('#tabs').getByRole('button', { name: '기록' }).click();
  await expect(page.locator('summary')).toHaveCount(2);
  await page.locator('summary').nth(1).click();
  await expect(page.locator('details[open]')).toContainText('모른다고 말해도 대화는 이어진다'); // As first written.
  await page.locator('summary').nth(0).click();
  await expect(page.locator('details').first().locator('dt', { hasText: '실천한 것' }).locator('+ dd')).toHaveText('예산 자료 정리하기');
  await tap(page, '걱정별');
  await expect(page.locator('h2')).toHaveText(['남들이 나를 어떻게 볼까 봐', '마음이 흔들리지 않은 날']);
});

const TODAY = '2026-12-30';
const PLANNED = { do: '질문에 천천히 답하기', shake: '답을 모르는 질문을 받았을 때', then: '숨을 한 번 쉬기', done: true };

test('a pause in the day: breathe, what happened, what to do now, and the evening goes on from it', async ({ page }) => {
  await at(page, TODAY, '14:20');
  await seed(page, { version: 1, days: { [TODAY]: { am: PLANNED } }, practice: {} });
  await tap(page, '잠깐 멈추기');
  await expect(heading(page)).toHaveText('숨부터 천천히 쉬어요');
  await tap(page, '다음');
  await tap(page, '닫기');
  await expect(heading(page)).toHaveText('질문에 천천히 답하기');
  expect((await stored(page)).days[TODAY]).toEqual({ am: PLANNED }); // Only breathing leaves nothing behind.

  await tap(page, '잠깐 멈추기');
  await tap(page, '다음');
  await page.locator('#what').fill('예산 질문에 답하지 못했다');
  await page.reload(); // The phone closed the app: the same pause goes on.
  await expect(page.locator('#what')).toHaveValue('예산 질문에 답하지 못했다');
  await tap(page, '다음');
  await expect(page.locator('.card')).toContainText('숨을 한 번 쉬기');
  await page.locator('#act').fill('자료를 찾아 보내기');
  await tap(page, '마치기');
  await expect(page.locator('.card')).toContainText('14:20 예산 질문에 답하지 못했다');
  await at(page, TODAY, '14:25');
  await tap(page, '잠깐 멈추기');
  await tap(page, '다음');
  await expect(page.locator('#what')).toHaveValue(''); // A finished pause is not written over.
  await page.locator('#what').fill('메일 답장이 늦었다');
  await tap(page, '닫기');
  expect((await stored(page)).days[TODAY].now).toEqual([
    { at: '14:20', what: '예산 질문에 답하지 못했다', act: '자료를 찾아 보내기', done: true }, { at: '14:25', what: '메일 답장이 늦었다', done: true }]);

  await at(page, TODAY, '21:00');
  await page.reload();
  await expect(page.getByRole('button', { name: '잠깐 멈추기', exact: true })).toBeVisible(); // In the evening too, under the day's questions.
  await tap(page, '저녁 기록 쓰기');
  await tap(page, '다음');
  await page.getByRole('button', { name: '이 일로 답하기' }).first().click();
  await expect(page.locator('#when')).toHaveValue('예산 질문에 답하지 못했다');
  await expect(page.getByRole('button', { name: '이 일로 답하기' })).toHaveCount(1);
  for (let i = 0; i < 3; i++) await tap(page, '다음');
  await expect(page.locator('.card')).toHaveText([/숨을 한 번 쉬기/, /14:20에 정한 일\s*자료를 찾아 보내기/]);
  await page.goto('/#/log');
  await page.locator('summary').click();
  await expect(page.locator('details dd', { hasText: '14:20' })).toContainText('정한 일: 자료를 찾아 보내기');
});

test('the screen stays lit while breathing, and only then', async ({ page }) => {
  await page.addInitScript(() => {
    let lit = 0;
    Object.defineProperty(navigator, 'wakeLock', { value: { request: async () => { document.documentElement.dataset.lit = String(++lit); return { released: false, release: async () => { document.documentElement.dataset.lit = String(--lit); } }; } } });
  });
  await page.goto('/#/now/1');
  await expect(page.locator('html')).toHaveAttribute('data-lit', '1');
  await tap(page, '다음');
  await expect(page.locator('html')).toHaveAttribute('data-lit', '0');
  await tap(page, '이전 질문');
  await expect(page.locator('html')).toHaveAttribute('data-lit', '1');
  await tap(page, '닫기');
  await expect(page.locator('html')).toHaveAttribute('data-lit', '0');
});

test('opened at the pause from the home screen, it ends on 오늘', async ({ page }) => {
  await at(page, TODAY, '14:20');
  await page.goto('/#/now/1');
  for (let i = 0; i < 2; i++) await tap(page, '다음');
  await page.locator('#act').fill('걷기');
  await tap(page, '마치기');
  await expect(heading(page)).toHaveText('오늘 하루를 준비해요');
  await expect(page).toHaveURL(/#\/$/);
  expect(await page.evaluate(() => history.state.depth)).toBe(0);
});

for (const time of ['14:20', '21:00']) {
  for (const size of [{ width: 320, height: 454 }, { width: 360, height: 560 }, { width: 390, height: 844 }, { width: 800, height: 360 }, { width: 1280, height: 800 }]) {
    test(`the sun breathes in view at ${time}, ${size.width}×${size.height}, beside its word`, async ({ page }) => {
      await page.setViewportSize(size);
      await at(page, TODAY, time);
      await page.goto('/#/now/1');
      await expect(page.locator('#scene')).toHaveAttribute('data-sun', 'breath');
      // Stops every animation at a moment of the breath, in ms.
      const still = (ms: number) => page.evaluate((t) => { for (const a of document.getAnimations()) { a.pause(); a.currentTime = t; } }, ms);
      const box = async (selector: string) => (await page.locator(selector).boundingBox())!;
      const picture = await box('#scene');
      await still(0);
      const low = await box('.sun');
      await expect(page.locator('.breath span').nth(0)).toHaveCSS('opacity', '1');
      await expect(page.locator('.breath span').nth(1)).toHaveCSS('opacity', '0');
      await still(4000);
      const high = await box('.sun'), word = await box('.breath');
      await expect(page.locator('.breath span').nth(1)).toHaveCSS('opacity', '1');
      expect(high.y).toBeLessThan(low.y - 20);
      expect(high.y).toBeGreaterThanOrEqual(picture.y);
      expect(high.y + high.height).toBeLessThanOrEqual(picture.y + picture.height);
      expect(word.x).toBeGreaterThanOrEqual(picture.x + 12);
      expect(word.x + word.width).toBeLessThan(high.x);
      expect(word.y).toBeGreaterThanOrEqual(picture.y);
      await expect(page.getByRole('button', { name: '다음', exact: true })).toBeInViewport({ ratio: 1 });
      await still(60_600);
      expect(await page.locator('.breaths i').evaluateAll((l) => new Set(l.map((i) => getComputedStyle(i).backgroundColor)).size)).toBe(1); // Six breaths, all lit.
    });
  }
}

test('the phone\'s back button steps back a question, and never back into a finished one', async ({ page }) => {
  await at(page, '2026-12-30', '07:30');
  await page.goto('/');
  await tap(page, '아침 기록 쓰기');
  await page.locator('#do').fill('듣기');
  await tap(page, '다음');
  await expect(heading(page)).toHaveText('언제 마음이 흔들릴 것 같나요?');
  await page.goBack();
  await expect(page.locator('#do')).toHaveValue('듣기');
  await tap(page, '다음');
  await tap(page, '이전 질문');
  await expect(page.locator('#do')).toBeVisible();
  await tap(page, '닫기');
  await expect(heading(page)).toHaveText('오늘 하루를 준비해요');
  await tap(page, '이어서 쓰기');
  await tap(page, '다음');
  await tap(page, '다음');
  await tap(page, '마치기');
  await expect(heading(page)).toHaveText('듣기');
  expect(await page.evaluate(() => history.state?.depth ?? 0)).toBe(0);

  await page.locator('#tabs').getByRole('button', { name: '이번 주' }).click();
  await page.getByRole('button', { name: /문장 고쳐 쓰기/ }).click();
  await page.goBack();
  await expect(heading(page)).toHaveText('결과와 나를 구분하기');
  await page.locator('#tabs').getByRole('button', { name: '기록' }).click();
  await page.goBack();
  await expect(heading(page)).toHaveText('듣기');
});

test('a question opened by its address goes back to the one before it, and home', async ({ page }) => {
  await at(page, '2026-12-30', '21:00');
  await page.goto('/#/pm/2');
  await tap(page, '이전 질문');
  await expect(heading(page)).toHaveText('오늘 실천한 것을 골라 보세요');
  await tap(page, '닫기');
  await expect(heading(page)).toHaveText('오늘 하루를 돌아봐요');
  await page.goto('/#/pm/99');
  await expect(page.locator('#bar')).toContainText('6/6');
});

test('practice opens its answer once something is written or chosen', async ({ page }) => {
  await page.goto('/#/practice/1');
  const answer = page.locator('#answer');
  await expect(page.getByRole('button', { name: '해설 보기' })).toBeDisabled();
  await answer.click();
  await expect(answer).toHaveValue('알 수 있는 것: \n알 수 없는 것: ');
  await heading(page).click();
  await expect(answer).toHaveValue('');
  expect(await stored(page)).toBeNull();
  await answer.click();
  await page.keyboard.type('답하지 못한 질문 두 개');
  await expect(answer).toHaveValue('알 수 있는 것: 답하지 못한 질문 두 개\n알 수 없는 것: ');
  await tap(page, '해설 보기');
  await expect(page.locator('#shown')).toBeFocused();
  await tap(page, '마치기');
  await expect(page.getByRole('button', { name: /내 경험 떠올리기/ })).toContainText('완료');

  await page.getByRole('button', { name: /사실과 평가 구분하기/ }).click();
  await page.locator('[data-i="0"]').click();
  await tap(page, '해설 보기');
  await expect(page.locator('.rows button', { hasText: '정답' })).toHaveCount(2);
  await tap(page, '다시 풀기');
  await expect(page.locator('[aria-pressed=true]')).toHaveCount(0);
});

test('records go out to a file and come back without replacing any, and can all be erased', async ({ page }) => {
  // Without a share sheet for the file, as on a computer or Android's Chrome, it is downloaded.
  await page.addInitScript(() => { Object.defineProperty(navigator, 'canShare', { value: () => false }); });
  await at(page, '2026-12-31', '09:00');
  await seed(page, { version: 1, days: { '2026-12-30': { pm: { learned: '첫 문장', done: true } } }, practice: {} });
  await page.getByRole('button', { name: '설정' }).click();
  await expect(page.locator('a.site')).toHaveAttribute('href', '../../');
  const saving = page.waitForEvent('download');
  await tap(page, '백업 파일 저장');
  const saved = await saving;
  expect(saved.suggestedFilename()).toBe('inner-practice-2026-12-31.json');
  const text = readFileSync(await saved.path(), 'utf8');

  await tap(page, '모든 기록 지우기');
  await tap(page, '취소');
  expect(Object.keys((await stored(page)).days)).toHaveLength(1);
  await tap(page, '모든 기록 지우기');
  await tap(page, '모두 지우기');
  expect(Object.keys((await stored(page)).days)).toHaveLength(0);

  const upload = (body: string) => page.locator('#file').setInputFiles({ name: 'b.json', mimeType: 'application/json', buffer: Buffer.from(body) });
  await upload('{"app":"other"}');
  await expect(page.locator('#notice')).toHaveText('이 앱의 백업 파일이 아니에요.');
  await upload(text);
  await expect(page.locator('#notice')).toHaveText('1일치 기록을 불러왔어요.');
  expect((await stored(page)).days['2026-12-30'].pm.learned).toBe('첫 문장');
});

test('hands the backup file to the phone\'s share sheet where there is one', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'canShare', { value: () => true });
    Object.defineProperty(navigator, 'share', { value: async ({ files }: { files: File[] }) => { document.title = files[0].name; } });
  });
  await page.goto('/#/more');
  await tap(page, '백업 파일 저장');
  await expect(page.locator('#notice')).toHaveText('백업 파일을 내보냈어요.');
  await expect(page).toHaveTitle(/설정/); // Drawn again after the sheet closed.
  await context.close();
});

test('says so when the browser does not keep the records', async ({ page }) => {
  await page.addInitScript(() => { Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); }; });
  await page.goto('/#/am/1');
  await page.locator('#do').fill('듣기');
  await expect(page.locator('#warn')).toBeVisible();
  await expect(page.locator('#state')).toHaveText('');
});

test('follows a record written in another tab', async ({ page, context }) => {
  await at(page, '2026-12-30', '08:00');
  await page.goto('/');
  const other = await context.newPage();
  await other.goto('/');
  await other.evaluate((k) => localStorage.setItem(k, JSON.stringify({ version: 1, days: { '2026-12-30': { am: { do: '다른 탭에서 쓴 일', done: true } } }, practice: {} })), KEY);
  await expect(heading(page)).toHaveText('다른 탭에서 쓴 일');
});

test('makes no request outside the app and opens offline after the first visit', async ({ page, context, baseURL }) => {
  const outside: string[] = [];
  page.on('request', (r) => { if (!r.url().startsWith(baseURL!)) outside.push(r.url()); });
  await page.goto('/');
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  await context.setOffline(true);
  await page.reload();
  await expect(heading(page)).toHaveText(/오늘 하루를/);
  const faces = await page.evaluate(async () => { await document.fonts.ready; return [...document.fonts].filter((f) => f.status === 'loaded').map((f) => `${f.family.replaceAll('"', '')} ${f.weight}`).sort(); });
  expect(faces).toEqual(['Noto Serif KR 400', 'Pretendard 400', 'Pretendard 600']);
  await context.setOffline(false);
  expect(outside).toEqual([]);
});

const SCREENS = ['#/', '#/week', '#/log', '#/more', '#/am/1', '#/am/3', '#/now/1', '#/now/2', '#/now/3', '#/pm/1', '#/pm/2', '#/pm/3', '#/pm/4', '#/pm/5', '#/pm/6', '#/practice/2', '#/practice/6'];
const FULL = { version: 1, days: {
  '2026-12-29': { pm: { next: '오전에한사람에게의견을물어보기'.repeat(3) } },
  '2026-12-26': { pm: { four: [0, 3], when: '회의에서 아무도 답하지 않았다', thought: '괜히 말했다', feel: [0, 5], worry: 2, did: '메모만 했다', learned: '아주긴문장도줄을넘겨서화면밖으로나가지않아야한다'.repeat(3), next: '물어보기', done: true } },
  '2026-12-30': { am: { do: '질문에 천천히 답하기', shake: '답을 모르는 질문을 받았을 때', then: '숨을 한 번 쉬기', done: true }, now: [{ at: '14:20', what: '예산 질문에 답하지 못했다', act: '자료를 찾아 보내기', done: true }] },
}, practice: { '1-2': { pick: [1], seen: true } } };

for (const scheme of ['light', 'dark'] as const) {
  for (const size of [{ width: 360, height: 640 }, { width: 390, height: 844 }, { width: 1280, height: 800 }]) {
    test(`fits ${size.width}×${size.height} in ${scheme}: no sideways scroll, 44px keys, readable words`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
      await page.setViewportSize(size);
      await at(page, '2026-12-30', '21:00');
      await seed(page, FULL);
      for (const hash of SCREENS) {
        await page.goto(`/${hash}`);
        const found = await page.evaluate(() => {
          const out: string[] = [];
          if (document.documentElement.scrollWidth > innerWidth) out.push(`sideways ${document.documentElement.scrollWidth}`);
          const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
          const rgb = (c: string) => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); return [...ctx.getImageData(0, 0, 1, 1).data]; };
          const light = (c: number[]) => { const [r, g, b] = c.map((v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
          const ground = (el: Element | null): number[] => { for (; el; el = el.parentElement) { const c = rgb(getComputedStyle(el).backgroundColor); if (c[3] === 255) return c; } return [255, 255, 255, 255]; };
          const shown = (el: Element) => { const r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1 && el.checkVisibility(); };
          for (const el of document.querySelectorAll('button, textarea, summary, a.site')) {
            const r = el.getBoundingClientRect();
            if (shown(el) && (r.height < 44 || r.width < 44)) out.push(`small ${el.textContent!.trim().slice(0, 12)} ${Math.round(r.width)}×${Math.round(r.height)}`);
            if (el.tagName === 'TEXTAREA' && parseFloat(getComputedStyle(el).fontSize) < 16) out.push('field under 16px');
          }
          const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
          while (walk.nextNode()) {
            const el = walk.currentNode.parentElement!;
            if (!walk.currentNode.textContent!.trim() || !shown(el) || el.closest('.sr, noscript, .start, .breath')) continue; // On the picture: measured below.
            const s = getComputedStyle(el);
            if (parseFloat(s.fontSize) < 14) out.push(`tiny ${el.textContent!.slice(0, 12)}`);
            const [a, b] = [light(rgb(s.color)), light(ground(el))].sort((x, y) => y - x);
            const ratio = (a + 0.05) / (b + 0.05);
            if (ratio < 4.5) out.push(`faint ${el.textContent!.slice(0, 12)} ${ratio.toFixed(2)}`);
          }
          return out;
        });
        expect(found, hash).toEqual([]);
      }
    });
  }
}

test('the sun in the picture starts the questions, is the pause between them, and is no key once the evening is written', async ({ page }) => {
  await at(page, TODAY, '10:00');
  await seed(page, { version: 1, days: { [TODAY]: { am: PLANNED } }, practice: {} });
  await expect(page.locator('.start')).toHaveText('잠깐 멈추기');
  await expect(page.getByRole('button', { name: '잠깐 멈추기' })).toHaveCount(1); // Once on the screen, not twice.
  await page.evaluate(() => localStorage.clear());
  await at(page, '2026-12-30', '21:00');
  await page.goto('/');
  const start = page.getByRole('button', { name: '저녁 기록 쓰기', exact: true });
  const [picture, key] = await Promise.all([page.locator('#scene').boundingBox(), start.boundingBox()]);
  expect(key).toEqual(picture);
  await expect(page.locator('#scene')).toHaveAttribute('data-sun', 'key');
  await page.mouse.click(picture!.x + 12, picture!.y + picture!.height - 12); // Anywhere on the picture.
  await expect(heading(page)).toHaveText('오늘 실천한 것을 골라 보세요');
  await expect(page.locator('.start')).toHaveCount(0);
  await tap(page, '최선을 다했다');
  await tap(page, '닫기');
  await expect(page.getByRole('button', { name: '이어서 쓰기', exact: true })).toBeVisible();
  await seed(page, { version: 1, days: { '2026-12-30': { pm: { learned: '듣기', done: true } } }, practice: {} });
  await expect(page.locator('#scene')).toHaveAttribute('data-sun', 'up');
  await expect(page.locator('.start')).toHaveCount(0);
});

/** The app as it is with a town picked and this weather there. */
const WEATHERS = { clear: 0, clouds: 2, overcast: 3, fog: 45, rain: 61, snow: 73 };
const underSky = (page: Page, day: string, time: string, code: number) => page.evaluate(([c, at]) => { localStorage.setItem('inner-practice:place:v1', 'seoul'); localStorage.setItem('inner-practice:weather:v1', JSON.stringify({ place: 'seoul', code: c, at })); }, [code, new Date(`${day}T${time}:00+09:00`).getTime()] as const);

for (const [name, day] of [['아침 기록 쓰기', '07:30'], ['잠깐 멈추기', '14:20'], ['저녁 기록 쓰기', '17:20'], ['저녁 기록 쓰기', '21:00'], ['들이쉬어요', '07:30'], ['들이쉬어요', '14:20'], ['들이쉬어요', '17:20'], ['들이쉬어요', '21:00']] as const) {
  for (const size of [{ width: 360, height: 560 }, { width: 390, height: 844 }, { width: 800, height: 360 }, { width: 1280, height: 800 }]) {
    test(`${name} at ${day} reads on every sky at ${size.width}×${size.height}`, async ({ page }, info) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.setViewportSize(size);
      await at(page, '2026-12-30', day);
      const breath = name === '들이쉬어요';
      await seed(page, { version: 1, days: { [TODAY]: { am: name === '잠깐 멈추기' ? PLANNED : {} } }, practice: {} });
      for (const [weather, code] of Object.entries(WEATHERS)) {
      await underSky(page, '2026-12-30', day, code);
      await page.goto(breath ? '/#/now/1' : '/');
      await page.reload();
      await expect(page.locator('html')).toHaveAttribute('data-weather', weather);
      await page.evaluate(() => Promise.all([...document.querySelectorAll('image')].map((i) => { const image = new Image(); image.src = i.getAttribute('href')!; return image.decode(); })));
      // A drop or a flake passes the word in a moment; what stays behind it is measured.
      await page.locator('.fall').evaluate((el) => { el.hidden = true; });
      const start = breath ? page.locator('.breath') : page.getByRole('button', { name, exact: true });
      const text = start.locator('span').first();
      if (breath) await page.evaluate(() => { for (const a of document.getAnimations()) { a.pause(); a.currentTime = 0; } });
      const word = await text.boundingBox();
      if (!breath) { const [sun, picture] = await Promise.all([start.locator('i').boundingBox(), page.locator('#scene').boundingBox()]);
      expect(word!.x).toBeGreaterThanOrEqual(picture!.x + 12);
      expect(word!.x + word!.width).toBeLessThan(sun!.x);
      expect(sun!.y).toBeGreaterThanOrEqual(picture!.y);
      expect(sun!.y + sun!.height).toBeLessThanOrEqual(picture!.y + picture!.height);
      expect(sun!.width).toBeGreaterThanOrEqual(44);
      const drawn = await page.locator('.sun').boundingBox(); // The key lies on the drawn sun.
      expect(Math.abs(drawn!.x - sun!.x) + Math.abs(drawn!.y - sun!.y) + Math.abs(drawn!.width - sun!.width)).toBeLessThan(3); }
      // The sky behind the word, at its palest and its darkest.
      const ink = await text.evaluate((el) => { const c = getComputedStyle(el).color; (el as HTMLElement).style.visibility = 'hidden'; return c; });
      // Playwright's own screenshot style is refused by the page's CSP in WebKit; the app's errors are read before it.
      expect(errors.get(info.testId)).toEqual([]);
      const shot = (await page.screenshot({ clip: word! })).toString('base64');
      errors.set(info.testId, []);
      const ratio = await page.evaluate(async ([png, c]) => {
        const image = new Image();
        image.src = `data:image/png;base64,${png}`;
        await image.decode();
        const canvas = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height });
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(image, 0, 0);
        const light = (r: number, g: number, b: number) => [r, g, b].map((v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
        const [r, g, b] = c.match(/\d+/g)!.map(Number);
        const word = light(r, g, b), { data } = ctx.getImageData(0, 0, image.width, image.height);
        let worst = 21;
        for (let i = 0; i < data.length; i += 4) { const [hi, lo] = [word, light(data[i], data[i + 1], data[i + 2])].sort((x, y) => y - x); worst = Math.min(worst, (hi + 0.05) / (lo + 0.05)); }
        return worst;
      }, [shot, ink] as const);
      expect(ratio, weather).toBeGreaterThanOrEqual(4.5);
      }
    });
  }
}

test('the picture follows the hour, and the weather of the town the reader picks', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, serviceWorkers: 'block', viewport: { width: 390, height: 844 } }); // So that the test sees the request itself.
  const page = await context.newPage();
  const asked: string[] = [];
  let code = 73;
  await context.route('https://api.open-meteo.com/**', (route) => {
    asked.push(route.request().url());
    return code < 0 ? route.abort() : route.fulfill({ json: { current: { weather_code: code } }, headers: { 'access-control-allow-origin': '*' } });
  });
  const html = page.locator('html');
  for (const [time, hour] of [['06:20', 'night'], ['07:30', 'dawn'], ['12:00', 'day'], ['17:20', 'dusk'], ['21:00', 'night']]) {
    await at(page, TODAY, time);
    await page.goto('/');
    await page.reload();
    await expect(html).toHaveAttribute('data-light', hour);
    await expect(html).toHaveAttribute('data-weather', 'clear');
  }
  expect(asked).toEqual([]);

  await tap(page, '지역 고르기');
  await tap(page, '제주');
  await expect(html).toHaveAttribute('data-weather', 'snow');
  await expect(page.getByRole('button', { name: '제주', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#view [aria-pressed=true]')).toHaveCount(1);
  await expect(page.locator('#weather')).toHaveText('지금 제주 날씨: 눈');
  expect(asked).toEqual(['https://api.open-meteo.com/v1/forecast?latitude=33.5&longitude=126.53&current=weather_code']);
  await page.reload();
  await expect(html).toHaveAttribute('data-weather', 'snow'); // Remembered: not asked again.
  expect(asked).toHaveLength(1);
  expect(await stored(page)).toBeNull(); // Not among the records.

  await expect(page.locator('#weather')).toHaveText('지금 제주 날씨: 눈');
  code = 61;
  await tap(page, '서울');
  await expect(page.locator('#weather')).toHaveText('지금 서울 날씨: 비');
  await expect(html).toHaveAttribute('data-weather', 'rain');
  code = -1;
  await tap(page, '부산');
  await expect(page.locator('#weather')).toHaveText('날씨를 받지 못했어요. 지금은 시각에만 맞춰 그려요.');
  await expect(html).toHaveAttribute('data-weather', 'clear');
  await tap(page, '날씨 없이');
  await expect(page.locator('#weather')).toHaveText('지금은 시각에만 맞춰 그려요.');
  const before = asked.length;
  await page.reload();
  await tap(page, '닫기');
  await expect(heading(page)).toHaveText('오늘 하루를 돌아봐요');
  await expect(page.getByRole('heading', { name: '풍경에 날씨 담기' })).toHaveCount(0);
  expect(asked).toHaveLength(before);
  await context.close();
});

test('the offer on 오늘 can be turned down, and asks no one', async ({ page }) => {
  await at(page, TODAY, '12:00');
  await page.goto('/');
  await tap(page, '날씨 없이 보기');
  await expect(page.getByRole('heading', { name: '풍경에 날씨 담기' })).toHaveCount(0);
  await page.reload();
  await expect(heading(page)).toBeVisible();
  await expect(page.getByRole('heading', { name: '풍경에 날씨 담기' })).toHaveCount(0);
});

test('the moon breathes at night, and the words say so', async ({ page }) => {
  await at(page, TODAY, '21:00');
  await page.goto('/#/now/1');
  await expect(page.locator('#view')).toContainText('달이 뜨면 4초 동안 들이쉬고, 달이 지면 6초 동안');
  await at(page, TODAY, '14:20');
  await page.reload();
  await expect(page.locator('#view')).toContainText('해가 뜨면 4초 동안');
});

test('keeps the field and the keys in view over the keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await at(page, '2026-12-30', '21:00');
  await seed(page, FULL);
  await page.goto('/#/pm/6');
  await page.locator('#next').click();
  await page.setViewportSize({ width: 390, height: 500 }); // What a phone's keyboard leaves.
  await expect(page.locator('body')).toHaveClass(/keys/);
  await expect.poll(() => page.locator('#scene').evaluate((el) => el.clientHeight)).toBe(0);
  await expect(page.locator('#next')).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('button', { name: '마치기' })).toBeInViewport({ ratio: 1 });
  const [field, key] = await Promise.all([page.locator('#next').boundingBox(), page.getByRole('button', { name: '마치기' }).boundingBox()]);
  expect(field!.y + field!.height).toBeLessThanOrEqual(key!.y);
  await tap(page, '마치기'); // Said over the keys, not under them.
  await expect(page.getByRole('alert')).toBeInViewport({ ratio: 1 });
  await page.locator('h1').click();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('body')).not.toHaveClass(/keys/);
});
