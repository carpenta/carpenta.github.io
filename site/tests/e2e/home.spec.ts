import { test, expect } from '@playwright/test';

test('korean home is served at the root', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ko');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('조일환');
});

test('english home is served under /en/', async ({ page }) => {
  await page.goto('/en/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Cho Il-hwan');
});

test('each page points at its translation', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute('href', 'https://carpenta.github.io/en/');
  await page.goto('/en/');
  await expect(page.locator('link[rel="alternate"][hreflang="ko"]')).toHaveAttribute('href', 'https://carpenta.github.io/');
});

test('the self-hosted font loads', async ({ page }) => {
  await page.goto('/');
  const loaded = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].some(
      (f) => f.family.replace(/["']/g, '') === 'Pretendard Variable' && f.status === 'loaded',
    );
  });
  expect(loaded).toBe(true);
});

for (const path of ['/', '/en/']) {
  test(`${path} downloads only the font pieces its text needs`, async ({ page }) => {
    const fonts: import('@playwright/test').Response[] = [];
    page.on('response', (response) => {
      if (response.request().resourceType() === 'font') fonts.push(response);
    });
    await page.goto(path, { waitUntil: 'networkidle' });
    const statuses = await page.evaluate(async () => {
      await document.fonts.ready;
      return [...document.fonts].map((f) => f.status);
    });
    expect(statuses).toContain('loaded');
    expect(statuses).toContain('unloaded');
    expect(statuses).not.toContain('error');
    let bytes = 0;
    for (const response of fonts) {
      expect(new URL(response.url()).pathname).toMatch(/^\/fonts\/pretendard\//);
      expect(response.status(), response.url()).toBe(200);
      bytes += (await response.body()).length;
    }
    // 나누기 전 통파일은 2,057,688바이트였다.
    expect(bytes).toBeGreaterThan(0);
    expect(bytes).toBeLessThan(1_000_000);
  });
}

test('korean home introduces the engineer, then every section', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('조일환, 데이터 · 인프라 엔지니어');
  await expect(page.getByText('데이터 · 인프라 엔지니어', { exact: true })).toBeVisible();
  await expect(page.getByRole('region', { name: '경력' })).toBeVisible();
  for (const name of ['기술', '프로젝트', '도구', '연락하기']) {
    await expect(page.getByRole('heading', { level: 2, name, exact: true })).toBeVisible();
  }
});

test('home has no education or certificates section', async ({ page }) => {
  for (const path of ['/', '/en/']) {
    await page.goto(path);
    await expect(page.locator('#education')).toHaveCount(0);
    await expect(page.locator('a[href="#education"]')).toHaveCount(0);
  }
});

test('english home shows translated content', async ({ page }) => {
  await page.goto('/en/');
  await expect(page.getByRole('heading', { name: 'SK Telecom', exact: true })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Experience' })).toBeVisible();
  // 언어 단추를 빼면 한글이 남아 있지 않다.
  const text = await page.locator('body').evaluate((body) => {
    const copy = body.cloneNode(true) as HTMLElement;
    copy.querySelectorAll('script, [lang="ko"]').forEach((el) => el.remove());
    return copy.textContent ?? '';
  });
  expect(text.match(/[가-힣]+/g) ?? []).toEqual([]);
});

test('the language switch goes to the matching page and back', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'English', exact: true }).click();
  await expect(page).toHaveURL(/\/en\/$/);
  await page.getByRole('link', { name: '한국어', exact: true }).click();
  await expect(page).toHaveURL(/127\.0\.0\.1:4321\/$/);
});

test('contact details from the résumé are present', async ({ page }) => {
  await page.goto('/');
  for (const place of [page.getByRole('banner'), page.getByRole('contentinfo')]) {
    await expect(place.getByRole('link', { name: 'carpenta.dev@gmail.com' })).toHaveAttribute('href', 'mailto:carpenta.dev@gmail.com');
    await expect(place.getByRole('link', { name: /github/i })).toHaveAttribute('href', 'https://github.com/carpenta');
  }
  await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
});

test('the public pages link nowhere near the résumé', async ({ page }) => {
  for (const path of ['/', '/en/', '/tools/', '/en/tools/']) {
    await page.goto(path);
    await expect(page.locator('a[href*="resume" i]'), path).toHaveCount(0);
  }
});

test('the tools preview links to the tool and to the full list', async ({ page }) => {
  await page.goto('/en/');
  await expect(page.getByRole('link', { name: /Folio/ })).toHaveAttribute('href', '/tools/folio/');
  await expect(page.getByRole('link', { name: 'All tools' })).toHaveAttribute('href', '/en/tools/');
});

for (const path of ['/', '/en/']) {
  test(`${path} has no horizontal scroll at 360px`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test('the 404 page sends visitors to the home page and the tools', async ({ page }) => {
  await page.goto('/404.html');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('페이지를 찾을 수 없습니다');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Page not found');
  await expect(page.getByRole('link', { name: '홈' })).toHaveAttribute('href', '/');
  await expect(page.getByRole('link', { name: '도구' })).toHaveAttribute('href', '/tools/');
});

test('the 404 page is noindex and does not claim to be the home page', async ({ page }) => {
  await page.goto('/404.html');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  await expect(page.locator('link[rel="alternate"]')).toHaveCount(0);
  await expect(page.locator('meta[property="og:url"]')).toHaveCount(0);
  await page.goto('/');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://carpenta.github.io/');
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
});

for (const { path, image } of [
  { path: '/', image: 'ko' }, { path: '/tools/', image: 'ko' },
  { path: '/en/', image: 'en' }, { path: '/en/tools/', image: 'en' },
]) {
  test(`${path} is shared with a large picture in its own language`, async ({ page, request }) => {
    await page.goto(path);
    const meta = (key: string) => page.locator(`meta[property="${key}"], meta[name="${key}"]`);
    await expect(meta('og:image')).toHaveAttribute('content', `https://carpenta.github.io/og/${image}.png`);
    await expect(meta('og:image:type')).toHaveAttribute('content', 'image/png');
    await expect(meta('og:image:width')).toHaveAttribute('content', '1200');
    await expect(meta('og:image:height')).toHaveAttribute('content', '630');
    await expect(meta('og:image:alt')).toHaveAttribute('content', image === 'ko' ? /^조일환, .*[가-힣]/ : /^Cho Il-hwan, [^가-힣]+$/);
    await expect(meta('twitter:card')).toHaveAttribute('content', 'summary_large_image');
    const response = await request.get(`/og/${image}.png`);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('image/png');
  });
}

test('the 404 page offers no share picture', async ({ page }) => {
  await page.goto('/404.html');
  await expect(page.locator('meta[property^="og:image"], meta[name^="twitter:"]')).toHaveCount(0);
});

test('the language switch is a labelled navigation landmark', async ({ page }) => {
  await page.goto('/');
  const link = page.getByRole('navigation', { name: '언어' }).getByRole('link', { name: 'English' });
  await expect(link).toHaveAttribute('href', '/en/');
  await expect(link).toHaveAttribute('hreflang', 'en');
  await page.goto('/en/');
  await expect(page.getByRole('navigation', { name: 'Language' }).getByRole('link', { name: '한국어' })).toHaveAttribute('href', '/');
});

const bg = (page: import('@playwright/test').Page) =>
  page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);

test('the theme follows the system setting on first visit', async ({ browser }) => {
  for (const colorScheme of ['light', 'dark'] as const) {
    const context = await browser.newContext({ colorScheme });
    const page = await context.newPage();
    await page.goto('/');
    expect(await bg(page)).toBe(colorScheme === 'light' ? 'rgb(255, 255, 255)' : 'rgb(13, 19, 32)');
    await context.close();
  }
});

test('the theme toggle switches and remembers the theme', async ({ browser }) => {
  for (const path of ['/', '/en/']) {
    const context = await browser.newContext({ colorScheme: 'dark' });
    const page = await context.newPage();
    await page.goto(path);
    const toggle = page.locator('button.theme-toggle');
    await expect(toggle).toBeVisible();
    await expect(toggle.locator('svg:visible')).toHaveCount(1);
    const darkLabel = await toggle.getAttribute('aria-label');
    expect(darkLabel).toBeTruthy();
    const darkIcon = await toggle.locator('svg:visible').getAttribute('class');
    await toggle.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    expect(await bg(page)).toBe('rgb(255, 255, 255)');
    expect(await toggle.getAttribute('aria-label')).not.toBe(darkLabel);
    expect(await toggle.locator('svg:visible').getAttribute('class')).not.toBe(darkIcon);
    await page.reload();
    expect(await bg(page)).toBe('rgb(255, 255, 255)');
    await page.locator('button.theme-toggle').click();
    expect(await bg(page)).toBe('rgb(13, 19, 32)');
    await context.close();
  }
});

test('the theme toggle stays visible at 360px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  await expect(page.locator('button.theme-toggle')).toBeVisible();
});

test('at 360px a section menu stays pinned while scrolling and jumps to each section', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  const menu = page.getByRole('navigation', { name: '섹션' });
  await expect(menu.getByRole('link')).toHaveText(['경력', '기술', '프로젝트', '도구']);
  const bottom = () => menu.evaluate((el) => el.getBoundingClientRect().bottom);
  const topOf = (selector: string) => page.locator(selector).first().evaluate((el) => el.getBoundingClientRect().top);
  for (const [name, id, title] of [['경력', 'experience', '#experience h2'], ['프로젝트', 'projects', '#projects h2'], ['도구', 'tools', '#tools h2']]) {
    await menu.getByRole('link', { name }).click();
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
    await expect(menu).toBeInViewport();
    // 부드럽게 옮겨 가는 동안은 자리가 바뀌므로 메뉴 바로 아래에 멈출 때까지 기다린다.
    await expect.poll(async () => (await topOf(title)) < 200, name).toBe(true);
    await expect.poll(async () => (await topOf(title)) >= (await bottom()), name).toBe(true);
  }
});

test('at 360px the language and theme buttons come before the name', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  const name = await page.getByRole('heading', { level: 1 }).boundingBox();
  for (const control of [page.getByRole('link', { name: 'English' }), page.locator('button.theme-toggle')]) {
    const box = await control.boundingBox();
    expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(name?.y ?? 0);
  }
});
