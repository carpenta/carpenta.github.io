import { test, expect } from '@playwright/test';
import registry from '../../src/data/tools.json' with { type: 'json' };

test('the korean tools page lists every registered tool', async ({ page }) => {
  await page.goto('/tools/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ko');
  await expect(page.getByRole('heading', { level: 1, name: '도구', exact: true })).toBeVisible();
  await expect(page.locator('a[data-tool]')).toHaveCount(registry.length);
  for (const tool of registry) {
    const link = page.locator(`a[data-tool="${tool.slug}"]`);
    await expect(link).toHaveAttribute('href', `/tools/${tool.slug}/`);
    await expect(link).toContainText(tool.title.ko);
    await expect(link).toContainText(tool.description.ko);
  }
});

test('the english tools page uses english copy and the same tool urls', async ({ page }) => {
  await page.goto('/en/tools/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  for (const tool of registry) {
    const link = page.locator(`a[data-tool="${tool.slug}"]`);
    await expect(link).toHaveAttribute('href', `/tools/${tool.slug}/`);
    await expect(link).toContainText(tool.title.en);
  }
});

for (const { path, locale } of [
  { path: '/', locale: 'ko' }, { path: '/en/', locale: 'en' },
  { path: '/tools/', locale: 'ko' }, { path: '/en/tools/', locale: 'en' },
] as const) {
  test(`${path} shows a described screenshot on every tool card, with its space reserved`, async ({ page }) => {
    await page.goto(path);
    for (const tool of registry) {
      const shot = page.locator(`a[data-tool="${tool.slug}"] img`);
      await expect(shot).toHaveCount(1);
      await expect(shot).toHaveAttribute('alt', tool.imageAlt[locale]);
      const before = await shot.boundingBox();
      await shot.scrollIntoViewIfNeeded();
      await expect.poll(() => shot.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0), tool.slug).toBe(true);
      // 적어 둔 크기가 파일의 실제 크기와 같아야 그림이 뜰 때 카드가 밀리지 않는다.
      expect(await shot.evaluate((el: HTMLImageElement) => [el.naturalWidth, el.naturalHeight])).toEqual([
        Number(await shot.getAttribute('width')), Number(await shot.getAttribute('height')),
      ]);
      expect((await shot.boundingBox())?.height).toBeCloseTo(before?.height ?? 0, 1);
    }
  });
}

test('the language switch on the tools page stays on the tools page', async ({ page }) => {
  await page.goto('/tools/');
  await page.getByRole('link', { name: 'English', exact: true }).click();
  await expect(page).toHaveURL(/\/en\/tools\/$/);
});

test('the name in the menu returns to the home page', async ({ page }) => {
  await page.goto('/en/tools/');
  await page.getByRole('link', { name: 'Cho Il-hwan' }).click();
  await expect(page).toHaveURL(/\/en\/$/);
});

for (const path of ['/tools/', '/en/tools/']) {
  test(`${path} has no horizontal scroll at 360px`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
}
