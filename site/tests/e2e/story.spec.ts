import { test, expect, type Page } from '@playwright/test';

const COMPANIES = {
  '/': ['enSalt', '카카오', '카카오페이', 'SK텔레콤', '호랑이얼굴'],
  '/en/': ['enSalt', 'Kakao', 'KakaoPay', 'SK Telecom', 'Tigerface'],
};
const POSTS = {
  '/': ['Co-Founder', '검색스팸팀', '페이팀', '검색 인프라팀', '플랫폼 리드'],
  '/en/': ['Co-Founder', 'Search Spam Team', 'Payment Team', 'Search Infrastructure Team', 'Platform Lead'],
};

for (const path of ['/', '/en/'] as const) {
  test(`${path} tells the career in time order, on the route map and below it`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('.stop .year')).toHaveText(['2010', '2012', '2017', '2018', '2025']);
    await expect(page.locator('.stop .name')).toHaveText(COMPANIES[path]);
    await expect(page.locator('.stop .post')).toHaveText(POSTS[path]);
    await expect(page.locator('#experience h2')).toHaveText(COMPANIES[path]);
  });

  test(`${path} has a described picture, a tech list and a result for every chapter`, async ({ page }) => {
    await page.goto(path);
    const chapters = page.locator('#experience article');
    await expect(chapters).toHaveCount(5);
    for (const chapter of await chapters.all()) {
      await expect(chapter.getByRole('heading', { level: 3 })).toBeVisible();
      await expect(chapter.locator('.stack')).toContainText(', ');
      await expect(chapter.locator('.result strong')).not.toBeEmpty();
      await expect(chapter.getByRole('img')).toHaveAttribute('aria-label', path === '/' ? /[가-힣]/ : /^[^가-힣]+$/);
    }
  });

  test(`${path} opens the technical details, with a design diagram for each SK Telecom chapter`, async ({ page }) => {
    await page.goto(path);
    const diagrams = page.locator('figure.diagram');
    await expect(diagrams).toHaveCount(3);
    await expect(diagrams.first()).toBeHidden();
    for (const summary of await page.locator('#experience summary').all()) await summary.click();
    for (const diagram of await diagrams.all()) {
      await expect(diagram).toBeVisible();
      await expect(diagram.locator('figcaption')).not.toBeEmpty();
      expect(await diagram.locator('.node').count()).toBeGreaterThan(3);
    }
    for (const detail of await page.locator('#experience details').all()) {
      await expect(detail.locator('h4').first()).toBeVisible();
    }
  });
}

test('every place on the route map leads to its part of the story', async ({ page }) => {
  await page.goto('/');
  const targets = await page.locator('.route a').evaluateAll((links) => links.map((a) => a.getAttribute('href')));
  expect(targets).toEqual(['#ensalt', '#kakao', '#kakao', '#kakaopay', '#kakaopay', '#data', '#infra', '#ai', '#skt', '#tigerface']);
  for (const target of new Set(targets)) await expect(page.locator(target ?? '')).toHaveCount(1);
  await page.getByRole('link', { name: 'Kubernetes 미들웨어 자동 프로비저닝 SaaS' }).click();
  await expect(page).toHaveURL(/#infra$/);
  await expect(page.getByRole('heading', { name: 'Kubernetes 미들웨어 자동 프로비저닝 SaaS' })).toBeInViewport();
});

/** 원의 가운데와 노선 끝의 가운데를 화면 좌표로 모은다. */
const joints = (page: Page) => page.evaluate(() => {
  const rings = [...document.querySelectorAll('.sign, .branch .stage')].map((el) => {
    const box = el.getBoundingClientRect();
    const ring = getComputedStyle(el, '::before');
    const half = parseFloat(ring.width) / 2;
    return [box.left + parseFloat(ring.left) + half, box.top + parseFloat(ring.top) + half];
  });
  const ends = [...document.querySelectorAll('.rope')].filter((el) => getComputedStyle(el).display !== 'none').flatMap((el) => {
    const box = el.getBoundingClientRect();
    const x = box.left + box.width / 2;
    return [...(el.matches('.head') ? [] : [[x, box.top]]), ...(el.matches('.tail') ? [] : [[x, box.bottom]])];
  });
  const weave = [...document.querySelectorAll('.weave')].find((el) => getComputedStyle(el).display !== 'none')!;
  const line = weave.getBoundingClientRect();
  const across = weave.matches('.across');
  // 폰의 첫 화면 노선은 첫 회사의 원까지 내려온다.
  if (!across) ends.push([line.left + line.width / 2, line.top + (line.height * 622.6) / 500]);
  const offLine = [...document.querySelectorAll('.stop .dot')].map((el) => {
    const dot = el.getBoundingClientRect();
    return across
      ? dot.top + dot.height / 2 - (line.top + line.height / 2)
      : dot.left + dot.width / 2 - (line.left + line.width / 2);
  });
  return { rings, ends, offLine };
});

for (const width of [1280, 861, 390]) {
  // 빌드 때 그린 노선이다. 스크롤로 자라는 노선은 motion.spec.ts가 본다.
  test(`at ${width}px the still route meets the middle of every circle, folded or opened`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    for (const open of [false, true]) {
      if (open) await page.locator('#experience details').evaluateAll((all) => all.forEach((el) => { (el as HTMLDetailsElement).open = true; }));
      const { rings, ends, offLine } = await joints(page);
      expect(rings).toHaveLength(8);
      expect(ends.length).toBeGreaterThanOrEqual(15);
      for (const [x, y] of ends) {
        const gap = Math.min(...rings.map(([rx, ry]) => Math.hypot(rx - x, ry - y)));
        expect(gap, `a strand ends at ${Math.round(x)}, ${Math.round(y)}`).toBeLessThan(1.5);
      }
      expect(offLine).toHaveLength(5);
      for (const off of offLine) expect(Math.abs(off)).toBeLessThan(1.5);
    }
  });
}

test('the waiting demo really takes 3.2 and 0.85 seconds, also with reduced motion', async ({ browser }) => {
  for (const reducedMotion of ['no-preference', 'reduce'] as const) {
    const context = await browser.newContext({ reducedMotion });
    const page = await context.newPage();
    await page.goto('/');
    await page.getByRole('button', { name: '3.2초와 0.85초 기다려 보기' }).click();
    const durations = await page.locator('#ai .run').evaluateAll((runs) =>
      runs.map((run) => run.getAnimations().map((animation) => animation.effect?.getComputedTiming().duration)));
    expect(durations).toEqual([[3200], [850]]);
    await context.close();
  }
});

for (const path of ['/', '/en/']) {
  test(`${path} has no horizontal scroll at 360px with every detail opened`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(path);
    await page.locator('#experience details').evaluateAll((all) => all.forEach((el) => { (el as HTMLDetailsElement).open = true; }));
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
}
