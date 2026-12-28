import { test, expect, type Page } from '@playwright/test';

/** 부드러운 이동 없이 바로 그 자리로 가서, 그림이 따라올 때까지 기다린다. */
async function scrollTo(page: Page, y: number) {
  await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
  await page.evaluate(() => new Promise<void>((settled) => {
    const read = () => [...document.querySelectorAll<HTMLElement>('.pic')].map((pic) => pic.dataset.progress).join();
    let before = '';
    let same = 0;
    const look = () => {
      const now = read();
      same = now === before ? same + 1 : 0;
      before = now;
      if (same > 5) settled();
      else requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  }));
}

/** 장면마다 멈추기 시작하는 스크롤 자리와 풀리는 자리. */
const tracks = (page: Page) => page.evaluate(() => {
  window.scrollTo({ top: 0, behavior: 'instant' });
  return [...document.querySelectorAll<HTMLElement>('.scene')].map((scene) => {
    const stage = scene.querySelector<HTMLElement>('.stage')!;
    const start = scene.getBoundingClientRect().top - parseFloat(getComputedStyle(stage).top);
    return { start, end: start + scene.offsetHeight - stage.offsetHeight };
  });
});

const stageTop = (page: Page, i: number) => page.locator('.stage').nth(i).evaluate((el) => el.getBoundingClientRect().top);
const progress = async (page: Page, i: number) => Number(await page.locator('.pic').nth(i).getAttribute('data-progress'));

test('each scene holds still while scrolling plays its picture, forwards and back', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await expect(page.locator('.pic.live')).toHaveCount(5);
  const scenes = await tracks(page);
  expect(scenes).toHaveLength(5);
  for (const [i, { start, end }] of scenes.entries()) {
    await scrollTo(page, start + 60);
    const top = await stageTop(page, i);
    const early = await progress(page, i);
    await scrollTo(page, end - 20);
    expect(Math.abs((await stageTop(page, i)) - top), `scene ${i} moved`).toBeLessThan(1);
    expect(early, `scene ${i} starts`).toBeLessThan(0.6);
    expect(await progress(page, i), `scene ${i} ends`).toBe(1);
    await scrollTo(page, start + 60);
    expect(await progress(page, i), `scene ${i} goes back`).toBeCloseTo(early, 2);
    await scrollTo(page, end + 200);
    expect(await stageTop(page, i), `scene ${i} lets go`).toBeLessThan(top - 150);
  }
});

/** 두 화면에서 눈에 띄게 다른 픽셀의 비율. */
const difference = (page: Page, shots: Buffer[]) => page.evaluate(async (images) => {
  const [a, b] = await Promise.all(images.map(async (data) => {
    const image = new Image();
    image.src = `data:image/png;base64,${data}`;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(image, 0, 0);
    return ctx.getImageData(0, 0, image.width, image.height).data;
  }));
  if (a.length !== b.length) return 1;
  let count = 0;
  for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 150) count++;
  return count / (a.length / 4);
}, shots.map((shot) => shot.toString('base64')));

for (const colorScheme of ['light', 'dark'] as const) {
  test(`every picture ends as the one drawn at build time (${colorScheme})`, async ({ browser }) => {
    const context = await browser.newContext({ colorScheme, viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.locator('.pic.live')).toHaveCount(5);
    for (const [i, { start, end }] of (await tracks(page)).entries()) {
      const pic = page.locator('.pic').nth(i);
      await scrollTo(page, start + 60);
      const early = await pic.screenshot();
      await scrollTo(page, end - 20);
      const played = await pic.screenshot();
      // 캔버스를 치우면 빌드 때 그린 SVG가 나온다.
      await pic.evaluate((el) => { el.classList.remove('live'); el.querySelector('canvas')!.style.display = 'none'; });
      const drawn = await pic.screenshot();
      expect(await difference(page, [played, drawn]), `picture ${i}`).toBeLessThan(0.004);
      expect(await difference(page, [early, drawn]), `picture ${i} had something to play`).toBeGreaterThan(0.01);
    }
    await context.close();
  });
}

for (const [width, height] of [[1440, 900], [1280, 800], [390, 844]]) {
  test(`at ${width}px the growing route passes through every circle`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await expect(page.locator('.career.cabled')).toHaveCount(1);
    const bottom = await page.locator('#skills').evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    const seen = new Set<string>();
    for (let y = 0; y < bottom; y += height * 0.3) {
      await scrollTo(page, y);
      const joints = await page.evaluate(() => {
        const canvas = document.querySelector<HTMLCanvasElement>('.cable')!;
        const box = canvas.getBoundingClientRect();
        const scale = canvas.width / box.width;
        const ctx = canvas.getContext('2d')!;
        return [...document.querySelectorAll<HTMLElement>('[data-year]')].flatMap((el, i) => {
          const at = el.getBoundingClientRect();
          const ring = getComputedStyle(el, '::before');
          const half = parseFloat(ring.width) / 2;
          const x = at.left + parseFloat(ring.left) + half;
          const middle = at.top + parseFloat(ring.top) + half;
          if (middle < 0 || middle > window.innerHeight) return [];
          // 원의 가운데 높이에서 가닥이 칠해진 자리들
          const row = ctx.getImageData(0, Math.round((middle - box.top) * scale), canvas.width, 1).data;
          const painted = [...Array(canvas.width).keys()].filter((n) => row[n * 4 + 3] > 20).map((n) => box.left + (n + 0.5) / scale - x);
          return [{ name: `${i}`, half, strands: painted.length, reach: Math.max(...painted.map(Math.abs)) }];
        });
      });
      for (const { name, half, strands, reach } of joints) {
        seen.add(name);
        expect(strands, `circle ${name} at ${Math.round(y)}`).toBeGreaterThan(3);
        expect(reach, `circle ${name} at ${Math.round(y)}`).toBeLessThan(half);
      }
    }
    expect(seen.size).toBe(8);
  });
}

test('the year beside the route follows the career', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const year = page.locator('.years span');
  const shown: number[] = [];
  for (const id of ['ensalt', 'kakao', 'kakaopay', 'data', 'infra', 'ai', 'tigerface']) {
    const y = await page.locator(`#${id}`).evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    await scrollTo(page, y - 900 * 0.66 + 40);
    shown.push(Number(await year.textContent()));
  }
  expect(shown).toEqual([2010, 2012, 2017, 2018, 2020, 2023, 2025]);
});

test('with reduced motion nothing moves, and nothing is missing', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('html.motion, .career canvas, .years')).toHaveCount(0);
  const heights = await page.locator('.scene').evaluateAll((all) => all.map((el) => (el as HTMLElement).offsetHeight - (el.firstElementChild as HTMLElement).offsetHeight));
  expect(heights).toEqual([0, 0, 0, 0, 0]);
  for (const marks of await page.locator('.pic .marks').all()) await expect(marks).toBeVisible();
  await context.close();
});

test('on paper every picture is complete', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.pic.live')).toHaveCount(5);
  await page.emulateMedia({ media: 'print' });
  for (const marks of await page.locator('.pic .marks').all()) await expect(marks).toBeVisible();
  for (const canvas of await page.locator('.career canvas').all()) await expect(canvas).toBeHidden();
  await expect(page.locator('.job > .rope').first()).toBeVisible();
});

test('a window too low to hold a scene lets it scroll past', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 560 });
  await page.goto('/');
  await expect(page.locator('.scene.free')).toHaveCount(5);
  const scene = page.locator('.scene').first();
  expect(await scene.evaluate((el) => (el as HTMLElement).offsetHeight - (el.firstElementChild as HTMLElement).offsetHeight)).toBe(0);
});
