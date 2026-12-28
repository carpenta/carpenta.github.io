import './style.css';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { loadPdf, extractDirectPageText, renderPdfPageToCanvas } from './pdf/reader';
import { OcrClient, type OcrProgress, type SupportedLang } from './ocr/client';
import { warpPerspective, estimateTargetDimensions } from './vision/warp';
import { applyFilters, calculateOtsuThreshold, removeRuledLines } from './vision/preprocess';
import type { QuadPoints, Point } from './vision/types';
import type { RoiField, RoiFieldRule } from './template/types';
import {
  cropRoiFromCanvas,
  getWhitelistForRule,
  serializeTemplate,
  parseTemplate,
  exportResultsToCsv,
  exportResultsToJson,
} from './template/manager';
import { SAMPLE_URL, createSampleFields } from './ui/sample';

// --- State ---
interface AppState {
  fileName: string;
  pdfDoc: PDFDocumentProxy | null;
  currentPage: number;
  /** 필터를 걸기 전의 쪽. 원근 보정은 여기에도 적용한다. */
  baseCanvas: HTMLCanvasElement | null;
  /** 화면에 보이고 글자를 읽는 쪽 */
  currentCanvas: HTMLCanvasElement | null;
  toolMode: 'view' | 'warp' | 'roi';
  warpCorners: QuadPoints | null;
  rois: RoiField[];
  zoom: number;
  /** 화면에 맞춘 상태면 창 크기가 바뀔 때 다시 맞춘다. */
  fitted: boolean;
  /** 여는 순서. 늦게 끝난 앞 파일이 뒤 파일을 덮지 않게 한다. */
  loadId: number;
  /** 보이는 쪽. 읽는 사이에 쪽이 바뀌면 그 결과는 버린다. */
  pageId: number;
  reading: boolean;
  filters: { grayscale: boolean; contrast: number; binarize: boolean; threshold: number };
}

const NO_FILTERS = { grayscale: false, contrast: 1, binarize: false, threshold: 128 };

const state: AppState = {
  fileName: '',
  pdfDoc: null,
  currentPage: 1,
  baseCanvas: null,
  currentCanvas: null,
  toolMode: 'view',
  warpCorners: null,
  rois: [],
  zoom: 1,
  fitted: true,
  loadId: 0,
  pageId: 0,
  reading: false,
  filters: { ...NO_FILTERS },
};

const ocrClient = new OcrClient('./tessdata');

// --- DOM References ---
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const welcomeEl = $('welcome');
const workspaceEl = $('workspace');
const dropZoneEl = $('drop-zone');
const chooseFileBtn = $('choose-file');
const trySampleBtn = $('try-sample');
const fileInput = $<HTMLInputElement>('file-input');

const fileBar = $('file-bar');
const fileNameEl = $('file-name');
const fileMetaEl = $('file-meta');
const openOtherBtn = $('open-other');
const closeFileBtn = $('close-file');

const docCanvas = $<HTMLCanvasElement>('doc-canvas');
const overlayLayer = $('overlay-layer');
const canvasContainer = $('canvas-container');

const toolViewBtn = $('tool-view');
const toolWarpBtn = $('tool-warp');
const toolRoiBtn = $('tool-roi');

const pageNav = $('page-nav');
const pagePrevBtn = $<HTMLButtonElement>('page-prev');
const pageNextBtn = $<HTMLButtonElement>('page-next');
const pageIndicator = $('page-indicator');

const zoomFitBtn = $('zoom-fit');
const zoomInBtn = $('zoom-in');
const zoomOutBtn = $('zoom-out');

const tabBtnText = $('tab-btn-text');
const tabBtnTemplate = $('tab-btn-template');
const tabBtnFilters = $('tab-btn-filters');
const tabPaneText = $('tab-pane-text');
const tabPaneTemplate = $('tab-pane-template');
const tabPaneFilters = $('tab-pane-filters');

const runFullOcrBtn = $<HTMLButtonElement>('run-full-ocr');
const ocrLangSelect = $<HTMLSelectElement>('ocr-lang');
const fullTextOutput = $<HTMLTextAreaElement>('full-text-output');
const copyTextBtn = $('copy-text');
const downloadTxtBtn = $('download-txt');

const roiTableBody = $<HTMLTableSectionElement>('roi-list-body');
const runTemplateOcrBtn = $<HTMLButtonElement>('run-template-ocr');
const exportCsvBtn = $('export-csv');
const exportJsonBtn = $('export-json');
const btnSaveTemplate = $('btn-save-template');
const btnLoadTemplate = $('btn-load-template');
const templateFileInput = $<HTMLInputElement>('template-file-input');

const filterGrayscale = $<HTMLInputElement>('filter-grayscale');
const filterContrast = $<HTMLInputElement>('filter-contrast');
const contrastVal = $('contrast-val');
const filterBinarize = $<HTMLInputElement>('filter-binarize');
const thresholdRow = $('threshold-row');
const filterThreshold = $<HTMLInputElement>('filter-threshold');
const thresholdVal = $('threshold-val');
const btnOtsu = $('btn-otsu');
const btnApplyFilters = $('btn-apply-filters');
const btnResetFilters = $('btn-reset-filters');

const progressEl = $('progress');
const progressTextEl = $('progress-text');
const errorMessageEl = $('error-message');
const noticeEl = $('notice');

// --- Helper Functions ---
function showProgress(text: string) {
  progressTextEl.textContent = text;
  progressEl.hidden = false;
}

function hideProgress() {
  progressEl.hidden = true;
}

let messageTimer = 0;
function showMessage(el: HTMLElement, message: string, ms: number) {
  window.clearTimeout(messageTimer);
  noticeEl.hidden = true;
  errorMessageEl.hidden = true;
  el.textContent = message;
  el.hidden = false;
  messageTimer = window.setTimeout(() => {
    el.hidden = true;
  }, ms);
}
const notify = (message: string) => showMessage(noticeEl, message, 4000);
const showError = (message: string) => showMessage(errorMessageEl, message, 7000);

function saveFile(name: string, content: string, type: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([content], { type: `${type};charset=utf-8` }));
  a.download = name;
  a.click();
  // Safari는 누른 뒤에 주소를 읽는다.
  window.setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
}

function switchTab(tab: 'text' | 'template' | 'filters') {
  tabBtnText.classList.toggle('active', tab === 'text');
  tabBtnText.setAttribute('aria-selected', tab === 'text' ? 'true' : 'false');
  tabPaneText.hidden = tab !== 'text';

  tabBtnTemplate.classList.toggle('active', tab === 'template');
  tabBtnTemplate.setAttribute('aria-selected', tab === 'template' ? 'true' : 'false');
  tabPaneTemplate.hidden = tab !== 'template';

  tabBtnFilters.classList.toggle('active', tab === 'filters');
  tabBtnFilters.setAttribute('aria-selected', tab === 'filters' ? 'true' : 'false');
  tabPaneFilters.hidden = tab !== 'filters';
}

function setToolMode(mode: 'view' | 'warp' | 'roi') {
  state.toolMode = mode;
  toolViewBtn.classList.toggle('active', mode === 'view');
  toolWarpBtn.classList.toggle('active', mode === 'warp');
  toolRoiBtn.classList.toggle('active', mode === 'roi');
  overlayLayer.classList.toggle('drawing', mode === 'roi');

  if (mode === 'warp' && state.currentCanvas && !state.warpCorners) {
    // 네 모서리는 5% 안쪽에서 시작한다.
    const { width: w, height: h } = state.currentCanvas;
    state.warpCorners = [
      { x: w * 0.05, y: h * 0.05 },
      { x: w * 0.95, y: h * 0.05 },
      { x: w * 0.95, y: h * 0.95 },
      { x: w * 0.05, y: h * 0.95 },
    ];
  }

  renderOverlay();
}

function updateFileBar() {
  fileNameEl.textContent = state.fileName;
  if (state.pdfDoc) {
    const total = state.pdfDoc.numPages;
    fileMetaEl.textContent = `PDF · ${state.currentPage} / ${total}쪽`;
    pageNav.hidden = total <= 1;
    pageIndicator.textContent = `${state.currentPage} / ${total}`;
    pagePrevBtn.disabled = state.currentPage <= 1;
    pageNextBtn.disabled = state.currentPage >= total;
  } else {
    fileMetaEl.textContent = state.currentCanvas ? `이미지 · ${state.currentCanvas.width} × ${state.currentCanvas.height} px` : '이미지';
    pageNav.hidden = true;
  }
  fileBar.hidden = false;
  welcomeEl.hidden = true;
  workspaceEl.hidden = false;
}

// --- Canvas Rendering & Viewport ---
function setZoom(zoom: number, fitted = false) {
  state.zoom = zoom;
  state.fitted = fitted;
  docCanvas.style.width = `${docCanvas.width * zoom}px`;
  docCanvas.style.height = `${docCanvas.height * zoom}px`;
  renderOverlay();
}

function fitToContainer() {
  if (!docCanvas.width || !docCanvas.height) return;
  const { paddingLeft, paddingTop } = getComputedStyle(canvasContainer);
  const width = canvasContainer.clientWidth - 2 * parseFloat(paddingLeft);
  const height = canvasContainer.clientHeight - 2 * parseFloat(paddingTop);
  setZoom(Math.max(0.1, Math.min(1, width / docCanvas.width, height / docCanvas.height)), true);
}

/** 지금 쪽을 그린다. 크기가 달라졌으면 화면에 다시 맞춘다. */
function renderDocToCanvas() {
  const page = state.currentCanvas;
  if (!page) return;
  const resized = docCanvas.width !== page.width || docCanvas.height !== page.height;
  docCanvas.width = page.width;
  docCanvas.height = page.height;
  docCanvas.getContext('2d')?.drawImage(page, 0, 0);
  if (resized) fitToContainer();
  else renderOverlay();
}

// --- Overlay Rendering (Warp Pins & ROI Boxes) ---
const CORNER_NAMES = ['왼쪽 위', '오른쪽 위', '오른쪽 아래', '왼쪽 아래'];

function place(el: HTMLElement, x: number, y: number, width: number, height: number) {
  el.style.left = `${x * state.zoom}px`;
  el.style.top = `${y * state.zoom}px`;
  el.style.width = `${width * state.zoom}px`;
  el.style.height = `${height * state.zoom}px`;
}

function renderOverlay() {
  overlayLayer.replaceChildren();
  const page = state.currentCanvas;
  if (!page) return;

  state.rois.forEach((roi, idx) => {
    const box = document.createElement('div');
    box.className = 'roi-box';
    box.title = roi.name;
    place(box, roi.rect.x * page.width, roi.rect.y * page.height, roi.rect.width * page.width, roi.rect.height * page.height);
    const number = document.createElement('span');
    number.className = 'roi-number';
    number.textContent = String(idx + 1);
    box.append(number);
    overlayLayer.append(box);
  });

  if (state.toolMode !== 'warp' || !state.warpCorners) return;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const outline = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
  outline.setAttribute('points', state.warpCorners.map((p) => `${p.x * state.zoom},${p.y * state.zoom}`).join(' '));
  svg.append(outline);
  overlayLayer.append(svg);

  state.warpCorners.forEach((corner, idx) => {
    const pin = document.createElement('div');
    pin.className = 'warp-pin';
    pin.title = `${CORNER_NAMES[idx]} 모서리`;
    pin.dataset.cornerIdx = String(idx);
    pin.style.left = `${corner.x * state.zoom}px`;
    pin.style.top = `${corner.y * state.zoom}px`;
    overlayLayer.append(pin);
  });

  const apply = document.createElement('button');
  apply.type = 'button';
  apply.className = 'btn primary warp-apply';
  apply.textContent = '원근 보정 실행';
  apply.addEventListener('click', executeWarp);
  overlayLayer.append(apply);
}

function warpCanvas(source: HTMLCanvasElement, corners: QuadPoints): HTMLCanvasElement {
  const { width, height } = estimateTargetDimensions(corners);
  const pixels = source.getContext('2d')!.getImageData(0, 0, source.width, source.height);
  const result = document.createElement('canvas');
  result.width = width;
  result.height = height;
  result.getContext('2d')!.putImageData(warpPerspective(pixels, corners, width, height), 0, 0);
  return result;
}

function executeWarp() {
  const { baseCanvas, currentCanvas, warpCorners } = state;
  if (!baseCanvas || !currentCanvas || !warpCorners) return;
  showProgress('원근 보정 중…');

  window.setTimeout(() => {
    try {
      // 필터를 걸었으면 걸기 전 쪽도 함께 편다. 그래야 필터를 바꾸거나 되돌려도 편 모양이 남는다.
      state.baseCanvas = warpCanvas(baseCanvas, warpCorners);
      state.currentCanvas = currentCanvas === baseCanvas ? state.baseCanvas : warpCanvas(currentCanvas, warpCorners);
      state.warpCorners = null;
      setToolMode('view');
      renderDocToCanvas();
      updateFileBar();
    } catch {
      showError('이 모양으로는 펼 수 없습니다. 네 모서리가 서로 엇갈리지 않게 놓아 주세요.');
    } finally {
      hideProgress();
    }
  }, 50);
}

// --- Dragging corners and boxes (mouse, finger or pen) ---
let drag: { corner: number } | { from: Point; box: HTMLElement } | null = null;

function pointOnPage(e: PointerEvent): Point {
  const rect = overlayLayer.getBoundingClientRect();
  const { width, height } = state.currentCanvas!;
  return {
    x: Math.max(0, Math.min(width, (e.clientX - rect.left) / state.zoom)),
    y: Math.max(0, Math.min(height, (e.clientY - rect.top) / state.zoom)),
  };
}

const between = (a: Point, b: Point) => ({
  x: Math.min(a.x, b.x),
  y: Math.min(a.y, b.y),
  width: Math.abs(a.x - b.x),
  height: Math.abs(a.y - b.y),
});

overlayLayer.addEventListener('pointerdown', (e) => {
  if (!state.currentCanvas || !e.isPrimary || e.button !== 0) return;
  const pin = (e.target as HTMLElement).closest<HTMLElement>('.warp-pin');
  if (pin) {
    drag = { corner: Number(pin.dataset.cornerIdx) };
  } else if (state.toolMode === 'roi') {
    const box = document.createElement('div');
    box.className = 'roi-box new';
    overlayLayer.append(box);
    drag = { from: pointOnPage(e), box };
  } else return;
  e.preventDefault();
  // 끄는 동안 핀을 다시 그리므로, 입력은 사라지지 않는 바깥 층이 끝까지 받는다.
  overlayLayer.setPointerCapture(e.pointerId);
});

overlayLayer.addEventListener('pointermove', (e) => {
  if (!drag || !e.isPrimary || !state.currentCanvas) return;
  const point = pointOnPage(e);
  if ('corner' in drag) {
    if (state.warpCorners) state.warpCorners[drag.corner] = point;
    renderOverlay();
  } else {
    const { x, y, width, height } = between(drag.from, point);
    place(drag.box, x, y, width, height);
  }
});

overlayLayer.addEventListener('pointerup', (e) => {
  if (!drag || !e.isPrimary) return;
  const done = drag;
  drag = null;
  if ('corner' in done || !state.currentCanvas) return;

  done.box.remove();
  const area = between(done.from, pointOnPage(e));
  if (area.width <= 10 || area.height <= 10) return;
  const { width, height } = state.currentCanvas;
  state.rois.push({
    id: `roi_${Date.now()}`,
    name: `필드 ${state.rois.length + 1}`,
    rect: { x: area.x / width, y: area.y / height, width: area.width / width, height: area.height / height },
    rule: 'all',
  });
  renderRoiTable();
  renderOverlay();
  switchTab('template');
});

overlayLayer.addEventListener('pointercancel', () => {
  if (drag && 'box' in drag) drag.box.remove();
  drag = null;
});

// --- ROI Table UI ---
function renderRoiTable() {
  roiTableBody.replaceChildren();
  if (state.rois.length === 0) {
    const cell = roiTableBody.insertRow().insertCell();
    cell.colSpan = 4;
    cell.textContent = '지정한 칸이 없습니다.';
    cell.parentElement!.className = 'empty-row';
    return;
  }

  state.rois.forEach((roi, idx) => {
    const row = roiTableBody.insertRow();

    const nameCell = row.insertCell();
    const number = document.createElement('span');
    number.className = 'roi-number';
    number.textContent = String(idx + 1);
    const name = document.createElement('input');
    name.type = 'text';
    name.value = roi.name;
    name.ariaLabel = `${idx + 1}번 칸 이름`;
    name.addEventListener('change', () => {
      roi.name = name.value.trim() || `필드 ${idx + 1}`;
      name.value = roi.name;
      renderOverlay();
    });
    const nameBox = document.createElement('div');
    nameBox.className = 'roi-name';
    nameBox.append(number, name);
    nameCell.append(nameBox);

    const rule = document.createElement('select');
    rule.ariaLabel = `${idx + 1}번 칸에 들어갈 글자`;
    rule.append(new Option('전체', 'all'), new Option('숫자', 'digits'), new Option('영문+숫자', 'alphanumeric'));
    rule.value = roi.rule || 'all';
    rule.addEventListener('change', () => {
      roi.rule = rule.value as RoiFieldRule;
    });
    row.insertCell().append(rule);

    const valueCell = row.insertCell();
    const value = document.createElement('span');
    value.className = 'roi-value';
    value.textContent = roi.extractedValue || '-';
    valueCell.append(value);
    if (roi.confidence !== undefined) {
      const confidence = document.createElement('span');
      confidence.className = 'roi-confidence';
      confidence.title = '읽은 값을 얼마나 믿을 수 있는지';
      confidence.textContent = `${roi.confidence.toFixed(0)}%`;
      valueCell.append(' ', confidence);
    }

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'btn icon';
    remove.textContent = '✕';
    remove.ariaLabel = `${roi.name} 칸 지우기`;
    remove.addEventListener('click', () => {
      state.rois.splice(idx, 1);
      renderRoiTable();
      renderOverlay();
    });
    row.insertCell().append(remove);
  });
}

// --- Loading Files (PDF & Images) ---
function clearFieldValues() {
  for (const roi of state.rois) {
    delete roi.extractedValue;
    delete roi.confidence;
  }
}

/** 새 쪽을 보여 준다. 앞 쪽에서 읽은 글자와 값, 필터는 남기지 않는다. */
function showPage(canvas: HTMLCanvasElement) {
  state.pageId += 1;
  state.baseCanvas = canvas;
  state.currentCanvas = canvas;
  state.warpCorners = null;
  fullTextOutput.value = '';
  clearFieldValues();
  resetFilterControls();
  // 작업 화면이 보여야 크기를 잴 수 있으므로 그리기보다 먼저 연다.
  updateFileBar();
  setToolMode('view');
  renderRoiTable();
  renderDocToCanvas();
  fitToContainer();
}

function openDocument(fileName: string, canvas: HTMLCanvasElement, pdfDoc: PDFDocumentProxy | null = null, rois: RoiField[] = []) {
  void state.pdfDoc?.destroy();
  state.fileName = fileName;
  state.pdfDoc = pdfDoc;
  state.currentPage = 1;
  state.rois = rois;
  showPage(canvas);
}

async function readPdfPage(pdfDoc: PDFDocumentProxy, number: number): Promise<HTMLCanvasElement> {
  const canvas = document.createElement('canvas');
  await renderPdfPageToCanvas(await pdfDoc.getPage(number), canvas, 2.0);
  return canvas;
}

async function drawPicture(url: string): Promise<HTMLCanvasElement> {
  const img = new Image();
  img.src = url;
  await img.decode();
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d')!;
  // 바탕이 투명한 그림도 흰 종이에 놓인 것처럼 읽는다.
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0);
  return canvas;
}

async function readImage(file: File): Promise<HTMLCanvasElement> {
  const url = URL.createObjectURL(file);
  try {
    return await drawPicture(url);
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function loadFile(file: File) {
  const turn = (state.loadId += 1);
  showProgress('파일 읽는 중…');
  try {
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    const pdfDoc = isPdf ? await loadPdf(await file.arrayBuffer()) : null;
    const canvas = pdfDoc ? await readPdfPage(pdfDoc, 1) : await readImage(file);
    if (turn === state.loadId) openDocument(file.name, canvas, pdfDoc);
    else void pdfDoc?.destroy();
  } catch (e) {
    if (turn !== state.loadId) return;
    showError(
      e instanceof Error && e.name === 'PasswordException'
        ? `${file.name}: 암호가 걸린 PDF는 열 수 없습니다. 암호를 푼 파일로 다시 열어 주세요.`
        : `${file.name}: 열지 못했습니다. PDF나 PNG, JPG, WebP 파일인지 확인해 주세요.`,
    );
  } finally {
    if (turn === state.loadId) hideProgress();
  }
}

async function goToPage(number: number) {
  const { pdfDoc } = state;
  if (!pdfDoc || number < 1 || number > pdfDoc.numPages) return;
  const turn = (state.loadId += 1);
  showProgress(`${number}쪽 여는 중…`);
  try {
    const canvas = await readPdfPage(pdfDoc, number);
    if (turn !== state.loadId) return;
    state.currentPage = number;
    showPage(canvas);
  } catch {
    if (turn === state.loadId) showError(`${number}쪽을 그리지 못했습니다.`);
  } finally {
    if (turn === state.loadId) hideProgress();
  }
}

// --- OCR Execution ---
const STEPS: Record<string, string> = {
  'loading tesseract core': '인식 엔진 불러오는 중',
  'initializing tesseract': '인식 엔진 준비 중',
  'loading language traineddata': '언어 데이터 불러오는 중',
  'initializing api': '인식 엔진 준비 중',
  'recognizing text': '글자 읽는 중',
};
/** 쪽 전체를 읽을 때 엔진에 넘길 사본. 괘선을 지우고, 작은 그림은 조금 키운다. 화면의 문서는 그대로 둔다. */
function pageForReading(page: HTMLCanvasElement): HTMLCanvasElement {
  const { width, height } = page;
  const pixels = page.getContext('2d')!.getImageData(0, 0, width, height);
  removeRuledLines(pixels.data, width, height);
  const clean = document.createElement('canvas');
  clean.width = width;
  clean.height = height;
  clean.getContext('2d')!.putImageData(pixels, 0, 0);
  if (Math.max(width, height) > 2500) return clean;

  const larger = document.createElement('canvas');
  larger.width = Math.round(width * 1.5);
  larger.height = Math.round(height * 1.5);
  const ctx = larger.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(clean, 0, 0, larger.width, larger.height);
  return larger;
}

const showStep = (p: OcrProgress) => showProgress(`${STEPS[p.status] ?? '준비 중'} ${Math.round(p.progress * 100)}%`);

/** 한 번에 하나만 읽는다. 읽는 사이에 다른 쪽을 열었으면 stale()이 참이 되고, 그 결과는 쓰지 않는다. */
async function read(task: (page: HTMLCanvasElement, stale: () => boolean) => Promise<void>) {
  if (!state.currentCanvas || state.reading) return;
  const { pageId } = state;
  state.reading = true;
  runFullOcrBtn.disabled = true;
  runTemplateOcrBtn.disabled = true;
  try {
    await task(state.currentCanvas, () => pageId !== state.pageId);
  } catch {
    if (pageId === state.pageId) showError('글자를 읽지 못했습니다. 인터넷 연결을 확인하고 다시 눌러 주세요. 인식 엔진은 처음 한 번 내려받습니다.');
  } finally {
    state.reading = false;
    runFullOcrBtn.disabled = false;
    runTemplateOcrBtn.disabled = false;
    hideProgress();
  }
}

runFullOcrBtn.addEventListener('click', () =>
  read(async (canvas, stale) => {
    // 글자가 들어 있는 PDF는 읽을 필요 없이 그대로 꺼낸다.
    if (state.pdfDoc) {
      showProgress('PDF에 글자가 들어 있는지 보는 중…');
      const direct = await extractDirectPageText(await state.pdfDoc.getPage(state.currentPage));
      if (stale()) return;
      if (direct.hasText) {
        fullTextOutput.value = direct.text;
        notify('PDF에 들어 있는 글자를 그대로 가져왔습니다.');
        return;
      }
    }

    showProgress('인식 엔진 준비 중…');
    const result = await ocrClient.recognize(pageForReading(canvas), { lang: ocrLangSelect.value as SupportedLang, onProgress: showStep });
    if (stale()) return;
    fullTextOutput.value = result.text;
    if (!result.text) showError('읽은 글자가 없습니다. 이미지 필터에서 흑백이나 대비를 조절해 보세요.');
  }),
);

runTemplateOcrBtn.addEventListener('click', () => {
  if (state.rois.length === 0) {
    showError("뽑을 칸이 없습니다. '양식 박스'를 누르고 문서 위에서 끌어 칸을 먼저 지정하세요.");
    return;
  }
  void read(async (canvas, stale) => {
    const fields = [...state.rois];
    for (const [i, roi] of fields.entries()) {
      showProgress(`칸 ${i + 1}/${fields.length} 읽는 중: ${roi.name}`);
      const result = await ocrClient.recognize(cropRoiFromCanvas(canvas, roi.rect), {
        // 숫자와 영문만 들어가는 칸에서는 한국어 데이터가 쉼표를 빠뜨리거나 숫자를 바꿔 읽게 한다.
        lang: roi.rule === 'digits' || roi.rule === 'alphanumeric' ? 'eng' : (ocrLangSelect.value as SupportedLang),
        whitelist: getWhitelistForRule(roi.rule),
      });
      if (stale()) return;
      roi.extractedValue = result.text.replace(/\s*\n+\s*/g, ' ');
      roi.confidence = result.confidence;
      renderRoiTable();
    }
    notify(`칸 ${fields.length}개에서 값을 읽었습니다.`);
  });
});

// --- Filter Controls ---
function resetFilterControls() {
  state.filters = { ...NO_FILTERS };
  filterGrayscale.checked = false;
  filterContrast.value = '1.0';
  contrastVal.textContent = '1.0';
  filterBinarize.checked = false;
  thresholdRow.hidden = true;
  filterThreshold.value = String(NO_FILTERS.threshold);
  thresholdVal.textContent = String(NO_FILTERS.threshold);
}

filterGrayscale.addEventListener('change', () => {
  state.filters.grayscale = filterGrayscale.checked;
});

filterContrast.addEventListener('input', () => {
  const val = parseFloat(filterContrast.value);
  state.filters.contrast = val;
  contrastVal.textContent = val.toFixed(1);
});

filterBinarize.addEventListener('change', () => {
  state.filters.binarize = filterBinarize.checked;
  thresholdRow.hidden = !filterBinarize.checked;
});

filterThreshold.addEventListener('input', () => {
  const val = parseInt(filterThreshold.value, 10);
  state.filters.threshold = val;
  thresholdVal.textContent = String(val);
});

btnOtsu.addEventListener('click', () => {
  if (!state.baseCanvas) return;
  const ctx = state.baseCanvas.getContext('2d');
  if (!ctx) return;
  const imgData = ctx.getImageData(0, 0, state.baseCanvas.width, state.baseCanvas.height);
  const otsuVal = calculateOtsuThreshold(imgData.data);
  state.filters.threshold = otsuVal;
  filterThreshold.value = String(otsuVal);
  thresholdVal.textContent = String(otsuVal);
});

btnApplyFilters.addEventListener('click', () => {
  if (!state.baseCanvas) return;
  showProgress('필터 적용 중…');

  setTimeout(() => {
    try {
      const ctx = state.baseCanvas!.getContext('2d');
      if (!ctx) return;
      const srcData = ctx.getImageData(0, 0, state.baseCanvas!.width, state.baseCanvas!.height);
      const filtered = applyFilters(srcData, state.filters);

      const canvas = document.createElement('canvas');
      canvas.width = filtered.width;
      canvas.height = filtered.height;
      const fCtx = canvas.getContext('2d');
      if (fCtx) fCtx.putImageData(filtered, 0, 0);

      state.currentCanvas = canvas;
      renderDocToCanvas();
    } catch {
      showError('필터를 적용하지 못했습니다.');
    } finally {
      hideProgress();
    }
  }, 20);
});

btnResetFilters.addEventListener('click', () => {
  resetFilterControls();
  state.currentCanvas = state.baseCanvas;
  renderDocToCanvas();
});

// --- Exports & Copy ---
copyTextBtn.addEventListener('click', async () => {
  if (!fullTextOutput.value) return;
  try {
    await navigator.clipboard.writeText(fullTextOutput.value);
    notify('클립보드에 복사했습니다.');
  } catch {
    fullTextOutput.select();
    showError('브라우저가 복사를 막았습니다. 선택된 글자를 직접 복사해 주세요.');
  }
});

downloadTxtBtn.addEventListener('click', () => {
  if (fullTextOutput.value) saveFile(`${state.fileName}_ocr.txt`, fullTextOutput.value, 'text/plain');
});

exportCsvBtn.addEventListener('click', () => {
  // 엑셀은 앞에 BOM이 있어야 한글을 바르게 연다.
  if (state.rois.length > 0) saveFile(`${state.fileName}_fields.csv`, `\uFEFF${exportResultsToCsv(state.rois)}`, 'text/csv');
});

exportJsonBtn.addEventListener('click', () => {
  if (state.rois.length > 0) saveFile(`${state.fileName}_fields.json`, exportResultsToJson(state.rois), 'application/json');
});

btnSaveTemplate.addEventListener('click', () => {
  if (state.rois.length === 0) {
    showError('저장할 칸이 없습니다.');
    return;
  }
  // 템플릿은 다른 문서에도 쓰므로 칸의 자리와 규칙만 담고, 이 문서에서 읽은 값은 넣지 않는다.
  const fields = state.rois.map(({ id, name, rect, rule }) => ({ id, name, rect, rule }));
  saveFile('lector_template.json', serializeTemplate({ name: `${state.fileName} 템플릿`, version: '1.0', fields }), 'application/json');
});

btnLoadTemplate.addEventListener('click', () => templateFileInput.click());

templateFileInput.addEventListener('change', async () => {
  const file = templateFileInput.files?.[0];
  templateFileInput.value = '';
  if (!file) return;
  try {
    const template = parseTemplate(await file.text());
    state.rois = template.fields;
    renderRoiTable();
    renderOverlay();
    notify(`'${template.name}'에서 칸 ${template.fields.length}개를 불러왔습니다.`);
  } catch {
    showError(`${file.name}: Lector에서 저장한 템플릿이 아닙니다.`);
  }
});

// --- Toolbar & UI Listeners ---
toolViewBtn.addEventListener('click', () => setToolMode('view'));
toolWarpBtn.addEventListener('click', () => setToolMode('warp'));
toolRoiBtn.addEventListener('click', () => setToolMode('roi'));

zoomFitBtn.addEventListener('click', fitToContainer);
zoomInBtn.addEventListener('click', () => setZoom(Math.min(3, state.zoom + 0.15)));
zoomOutBtn.addEventListener('click', () => setZoom(Math.max(0.1, state.zoom - 0.15)));

pagePrevBtn.addEventListener('click', () => goToPage(state.currentPage - 1));
pageNextBtn.addEventListener('click', () => goToPage(state.currentPage + 1));

tabBtnText.addEventListener('click', () => switchTab('text'));
tabBtnTemplate.addEventListener('click', () => switchTab('template'));
tabBtnFilters.addEventListener('click', () => switchTab('filters'));

chooseFileBtn.addEventListener('click', () => fileInput.click());
openOtherBtn.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', () => {
  const file = fileInput.files?.[0];
  // 비워 두어야 같은 파일을 다시 골라도 열린다.
  fileInput.value = '';
  if (file) void loadFile(file);
});

closeFileBtn.addEventListener('click', () => {
  void state.pdfDoc?.destroy();
  state.loadId += 1;
  state.pageId += 1;
  state.fileName = '';
  state.pdfDoc = null;
  state.baseCanvas = null;
  state.currentCanvas = null;
  state.rois = [];
  state.warpCorners = null;
  fullTextOutput.value = '';
  docCanvas.width = 0;
  docCanvas.height = 0;
  setToolMode('view');
  renderRoiTable();
  hideProgress();
  fileBar.hidden = true;
  workspaceEl.hidden = true;
  welcomeEl.hidden = false;
});

trySampleBtn.addEventListener('click', async () => {
  const turn = (state.loadId += 1);
  try {
    const canvas = await drawPicture(SAMPLE_URL);
    if (turn === state.loadId) openDocument('sample_invoice.png', canvas, null, createSampleFields());
  } catch {
    if (turn === state.loadId) showError('샘플을 불러오지 못했습니다. 인터넷 연결을 확인하고 다시 눌러 주세요.');
  }
});

// --- Drag & Drop ---
// 화면 어디에 놓아도 연다. 막지 않으면 브라우저가 이 화면을 떠나 그 파일을 연다.
window.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropZoneEl.classList.add('over');
});
window.addEventListener('dragleave', (e) => {
  if (!e.relatedTarget) dropZoneEl.classList.remove('over');
});
window.addEventListener('drop', (e) => {
  e.preventDefault();
  dropZoneEl.classList.remove('over');
  const file = e.dataTransfer?.files[0];
  if (file) void loadFile(file);
});

window.addEventListener('resize', () => {
  if (state.currentCanvas && state.fitted) fitToContainer();
});
