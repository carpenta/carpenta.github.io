import * as pdfjsLib from 'pdfjs-dist';
import type { PDFDocumentProxy, PDFPageProxy } from 'pdfjs-dist';

export interface ExtractedPdfText {
  hasText: boolean;
  text: string;
  charCount: number;
}

/** PDF 문서를 로드합니다. */
export async function loadPdf(data: ArrayBuffer | Uint8Array): Promise<PDFDocumentProxy> {
  // 워커가 자기 위치를 기준으로 주소를 풀지 않게, 이 페이지를 기준으로 한 전체 주소를 넘긴다.
  const at = (path: string) => new URL(`./pdf/${path}`, document.baseURI).href;
  pdfjsLib.GlobalWorkerOptions.workerSrc = at('pdf.worker.min.mjs');
  return await pdfjsLib.getDocument({
    data,
    isEvalSupported: false,
    useSystemFonts: true,
    // 글꼴을 넣지 않고 이름만 적은 한국어 PDF는 글자표가 있어야 읽을 수 있다.
    cMapUrl: at('cmaps/'),
    cMapPacked: true,
    standardFontDataUrl: at('standard_fonts/'),
  }).promise;
}

/**
 * PDF 페이지에 내장된 디지털 텍스트 레이어를 직접 추출합니다. 스캔본이 아니면 OCR 없이 원문을 얻습니다.
 */
export async function extractDirectPageText(page: PDFPageProxy): Promise<ExtractedPdfText> {
  const content = await page.getTextContent();
  const lines: string[] = [];
  let line = '';
  let last: { y: number; end: number } | null = null;

  for (const item of content.items) {
    if (!('str' in item) || !item.str) continue;
    // item.transform = [scaleX, skewX, skewY, scaleY, posX, posY]
    const [, , , , x, y] = item.transform as number[];
    if (last && Math.abs(y - last.y) > 5) {
      lines.push(line.trim());
      line = '';
    } else if (last && !/\s$/.test(line) && !/^\s/.test(item.str) && !(x - last.end < 1)) {
      // 한 낱말이 여러 조각으로 나뉘어 있기도 해서, 실제로 벌어진 곳에만 빈칸을 넣는다.
      line += ' ';
    }
    line += item.str;
    last = { y, end: x + item.width };
  }
  lines.push(line.trim());

  const text = lines.filter(Boolean).join('\n');
  const charCount = text.replace(/\s+/g, '').length;
  // 쪽 번호만 글자로 든 스캔본도 있어서, 다섯 글자가 넘어야 글자가 든 쪽으로 본다.
  return { hasText: charCount > 5, text, charCount };
}

/** PDF 페이지를 캔버스에 렌더링합니다 (OCR 및 화면 표시용, 기본 2.0 배율로 고해상도 유지). */
export async function renderPdfPageToCanvas(
  page: PDFPageProxy,
  canvas: HTMLCanvasElement,
  scale: number = 2.0
): Promise<void> {
  const viewport = page.getViewport({ scale });
  canvas.width = viewport.width;
  canvas.height = viewport.height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context not available');
  }

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const renderContext = {
    canvasContext: ctx,
    viewport,
  };

  await page.render(renderContext).promise;
}
