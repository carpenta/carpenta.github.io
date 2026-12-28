import type { NormalizedRect, RoiField } from '../template/types';

// A4 at 150 dpi. Every value is drawn at a fixed place, so the sample's boxes below sit on them whatever the font.
const WIDTH = 1240;
const HEIGHT = 1754;
const TABLE_Y = 490;
const ROW = 50;
const ITEMS = [
  { name: '복사용지 A4 (Copy paper)', qty: '10', price: '25,000', sum: '250,000' },
  { name: '화이트보드 (Whiteboard)', qty: '2', price: '400,000', sum: '800,000' },
  { name: '사무용 의자 (Office chair)', qty: '3', price: '150,000', sum: '450,000' },
];
const TOTAL_Y = TABLE_Y + 45 + ITEMS.length * ROW;

const box = (x: number, y: number, width: number, height: number): NormalizedRect => ({
  x: x / WIDTH,
  y: y / HEIGHT,
  width: width / WIDTH,
  height: height / HEIGHT,
});

/** 샘플 문서에 미리 지정해 두는 칸 */
export const createSampleFields = (): RoiField[] => [
  { id: 'sample_number', name: '문서번호', rect: box(180, 184, 260, 36), rule: 'alphanumeric' },
  { id: 'sample_date', name: '발행일자', rect: box(180, 226, 260, 36), rule: 'digits' },
  { id: 'sample_registration', name: '등록번호', rect: box(400, 299, 260, 36), rule: 'digits' },
  { id: 'sample_total', name: '합계금액', rect: box(940, TOTAL_Y + 8, 200, 40), rule: 'digits' },
];

/** 바로 써 볼 수 있는 거래명세서를 캔버스에 그립니다. 상호 · 이름 · 번호는 모두 지어낸 것입니다. */
export function createSampleDocumentCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const text = (value: string, x: number, y: number, font = '22px sans-serif', color = '#111827', align: CanvasTextAlign = 'left') => {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.fillText(value, x, y);
  };
  const panel = (x: number, y: number, width: number, height: number, fill?: string) => {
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

  text('거래명세서 (INVOICE)', WIDTH / 2, 140, 'bold 44px sans-serif', '#111827', 'center');
  text('문서번호', 80, 210);
  text('INV-2026-1022', 190, 210);
  text('발행일자', 80, 252);
  text('2026-10-22', 190, 252);

  panel(80, 280, WIDTH - 160, 160);
  panel(80, 280, 180, 160, '#f3f4f6');
  text('공급자', 170, 367, 'bold 22px sans-serif', '#111827', 'center');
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
  const head = 'bold 20px sans-serif';
  text('품목 (Item)', 110, TABLE_Y + 30, head);
  text('수량 (Qty)', 600, TABLE_Y + 30, head);
  text('단가 (Price)', 750, TABLE_Y + 30, head);
  text('금액 (Amount)', 950, TABLE_Y + 30, head);
  ITEMS.forEach((item, i) => {
    const y = TABLE_Y + 45 + i * ROW;
    panel(80, y, WIDTH - 160, ROW);
    text(item.name, 110, y + 32, '20px sans-serif');
    text(item.qty, 630, y + 32, '20px sans-serif');
    text(item.price, 750, y + 32, '20px sans-serif');
    text(item.sum, 950, y + 32, '20px sans-serif');
  });

  panel(80, TOTAL_Y, WIDTH - 160, 55, '#f9fafb');
  text('합계금액 (Total, KRW)', 110, TOTAL_Y + 36, 'bold 22px sans-serif');
  text('1,500,000', 950, TOTAL_Y + 36, 'bold 22px sans-serif');

  text('* Lector를 시험해 보는 문서입니다. 상호와 이름, 번호는 모두 지어낸 것입니다.', 80, TOTAL_Y + 110, '18px sans-serif', '#4b5563');
  return canvas;
}
