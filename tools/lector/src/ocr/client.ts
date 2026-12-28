import { createWorker, PSM, type Worker } from 'tesseract.js';

export type SupportedLang = 'kor' | 'eng' | 'kor+eng';

export interface OcrProgress {
  status: string;
  progress: number; // 0.0 ~ 1.0
}

export type OcrProgressCallback = (p: OcrProgress) => void;

export interface OcrOptions {
  lang?: SupportedLang;
  whitelist?: string; // e.g. "0123456789-"
  onProgress?: OcrProgressCallback;
}

export interface OcrResult {
  text: string;
  confidence: number;
}

export class OcrClient {
  private worker: Worker | null = null;
  private currentLang: SupportedLang | null = null;
  private onProgress: OcrProgressCallback | undefined;
  private basePath: string;

  constructor(basePath: string = './tessdata') {
    this.basePath = basePath.replace(/\/+$/, '');
  }

  /** 워커를 생성하거나 이미 생성된 워커를 재사용합니다. */
  private async getWorker(lang: SupportedLang): Promise<Worker> {
    if (this.worker && this.currentLang === lang) return this.worker;
    if (this.worker) {
      // 이미 받은 언어 데이터는 다시 받지 않는다.
      await this.worker.reinitialize(lang, 1);
      this.currentLang = lang;
      return this.worker;
    }

    this.worker = await createWorker(lang.split('+'), 1, {
      workerPath: `${this.basePath}/worker.min.js`,
      // 폴더를 주면 브라우저가 SIMD를 지원하는지 보고 맞는 엔진을 고른다.
      corePath: this.basePath,
      langPath: this.basePath,
      gzip: true,
      // 기본값은 언어 데이터를 IndexedDB에 남긴다. 이 도구는 브라우저에 아무것도 남기지 않는다.
      cacheMethod: 'none',
      logger: (m) => this.onProgress?.({ status: m.status, progress: m.progress }),
    });
    this.currentLang = lang;
    return this.worker;
  }

  /** 캔버스에 그려진 글자를 읽습니다. */
  async recognize(image: HTMLCanvasElement, options: OcrOptions = {}): Promise<OcrResult> {
    this.onProgress = options.onProgress;
    const worker = await this.getWorker(options.lang ?? 'kor+eng');
    await worker.setParameters({
      tessedit_char_whitelist: options.whitelist ?? '',
      // 줄 순서대로 읽는다. 단을 알아서 나누게 하면(AUTO) 표와 양식에서 칸 이름이 통째로 빠진다.
      tessedit_pageseg_mode: PSM.SINGLE_BLOCK,
    });
    const { data } = await worker.recognize(image);
    // 한국어 데이터는 떨어진 거리만큼 빈칸을 채워 넣는다. 칸이 나뉜 표시로 두 개만 남긴다.
    return { text: data.text.trim().replace(/ {2,}/g, '  '), confidence: data.confidence };
  }

  /** 워커 종료 및 메모리 해제 */
  async terminate(): Promise<void> {
    const { worker } = this;
    this.worker = null;
    this.currentLang = null;
    await worker?.terminate();
  }
}
