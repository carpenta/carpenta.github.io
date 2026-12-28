// Draws the sample invoice into public/sample-invoice.png. Run it by hand after changing the drawing:
//   node scripts/draw-sample.mjs
// The picture is committed, so the sample looks the same, and reads the same, on every device.
// Every value sits at a fixed place: src/ui/sample.ts marks its boxes there.
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const SITE = new URL('../../../site/', import.meta.url);
const OUT = fileURLToPath(new URL('../public/sample-invoice.png', import.meta.url));

async function draw(everyLetter) {
  // A canvas does not wait for a web font, so the pieces that hold these letters are loaded first.
  await Promise.all(['', 'bold '].map((weight) => document.fonts.load(`${weight}22px "Pretendard Variable"`, everyLetter)));

  const WIDTH = 1240;
  const HEIGHT = 1754;
  const TABLE_Y = 490;
  const ROW = 50;
  const ITEMS = [
    { name: '복사용지 A4', qty: '10', price: '25,000', sum: '250,000' },
    { name: '화이트보드', qty: '2', price: '400,000', sum: '800,000' },
    { name: '사무용 의자', qty: '3', price: '150,000', sum: '450,000' },
  ];
  const TOTAL_Y = TABLE_Y + 45 + ITEMS.length * ROW;

  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d');

  const text = (value, x, y, font = '22px "Pretendard Variable"', color = '#111827', align = 'left') => {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.fillText(value, x, y);
  };
  const panel = (x, y, width, height, fill) => {
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fillRect(x, y, width, height);
    }
    ctx.strokeRect(x, y, width, height);
  };

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.strokeStyle = '#333333';
  ctx.lineWidth = 3;
  ctx.strokeRect(60, 60, WIDTH - 120, HEIGHT - 120);
  ctx.strokeStyle = '#666666';
  ctx.lineWidth = 1.5;

  text('거래명세서', WIDTH / 2, 140, 'bold 44px "Pretendard Variable"', '#111827', 'center');
  text('문서번호', 80, 210);
  text('INV-2026-1022', 190, 210);
  text('발행일자', 80, 252);
  text('2026-10-22', 190, 252);

  panel(80, 280, WIDTH - 160, 160);
  panel(80, 280, 180, 160, '#f3f4f6');
  text('공급자', 170, 367, 'bold 22px "Pretendard Variable"', '#111827', 'center');
  text('등록번호', 290, 325);
  text('123-45-67890', 410, 325);
  text('상호', 290, 367);
  text('햇살문구 (예시)', 410, 367);
  text('대표자', 290, 409);
  text('홍길동', 410, 409);
  text('업태', 750, 325);
  text('도소매 / 문구', 850, 325);
  text('소재지', 750, 367);
  text('예시시 보기로 1', 850, 367);

  panel(80, TABLE_Y, WIDTH - 160, 45, '#e5e7eb');
  const head = 'bold 20px "Pretendard Variable"';
  text('품목', 110, TABLE_Y + 30, head);
  text('수량', 600, TABLE_Y + 30, head);
  text('단가', 750, TABLE_Y + 30, head);
  text('금액', 950, TABLE_Y + 30, head);
  ITEMS.forEach((item, i) => {
    const y = TABLE_Y + 45 + i * ROW;
    panel(80, y, WIDTH - 160, ROW);
    text(item.name, 110, y + 32, '20px "Pretendard Variable"');
    text(item.qty, 630, y + 32, '20px "Pretendard Variable"');
    text(item.price, 750, y + 32, '20px "Pretendard Variable"');
    text(item.sum, 950, y + 32, '20px "Pretendard Variable"');
  });

  panel(80, TOTAL_Y, WIDTH - 160, 55, '#f9fafb');
  text('합계금액', 110, TOTAL_Y + 36, 'bold 22px "Pretendard Variable"');
  text('1,500,000', 950, TOTAL_Y + 36);

  text('* 읽기를 시험해 보는 문서입니다. 상호와 이름, 번호는 모두 지어낸 것입니다.', 80, TOTAL_Y + 110, '18px "Pretendard Variable"', '#4b5563');
  return canvas.toDataURL('image/png').split(',')[1];
}

const browser = await chromium.launch();
const page = await browser.newPage();
const css = await readFile(new URL('src/styles/pretendard.css', SITE), 'utf8');
await page.route('http://sample.localhost/**', async (route) => {
  const { pathname } = new URL(route.request().url());
  if (pathname === '/') await route.fulfill({ contentType: 'text/html', body: `<style>${css}</style>` });
  else await route.fulfill({ body: await readFile(new URL(`public${pathname}`, SITE)) });
});
await page.goto('http://sample.localhost/');
const png = await page.evaluate(draw, [...new Set(draw.toString())].join(''));
await writeFile(OUT, Buffer.from(png, 'base64'));
await browser.close();
