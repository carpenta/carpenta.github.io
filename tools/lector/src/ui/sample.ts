import type { NormalizedRect, RoiField } from '../template/types';

// The picture is drawn by scripts/draw-sample.mjs. The boxes below sit on the values it draws.
export const SAMPLE_URL = './sample-invoice.png';
const WIDTH = 1240;
const HEIGHT = 1754;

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
  { id: 'sample_total', name: '합계금액', rect: box(940, 693, 200, 40), rule: 'digits' },
];
