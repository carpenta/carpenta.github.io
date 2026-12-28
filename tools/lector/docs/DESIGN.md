# Lector — document OCR & text extractor

## Contract

Static GitHub Pages application for optical character recognition and structured form extraction from PDF documents and camera-captured images. There is no API, cloud upload, user account, analytics, external service worker, or remote tracking. Selected files and extracted texts are never sent or persisted. A strict CSP meta tag limits every network request to the same origin.

Core guarantees:
- **Dual-path PDF processing:** If a digital text layer exists, text is taken directly without OCR. The character maps and standard fonts of pdf.js are shipped, so Korean PDFs that name a font without embedding it work too. Scanned or flattened pages are rasterized to high-DPI canvas before OCR.
- **Client-only inference:** Tesseract.js WASM and trained language datasets (`kor`, `eng`) execute entirely in local Web Workers, keeping the main UI thread responsive. The language data is not cached in IndexedDB (`cacheMethod: 'none'`); only the HTTP cache applies.
- **In-memory transformation:** 4-point perspective warp and image filters (grayscale, contrast, Otsu binarization) run through pure TypeScript algorithms without heavy external WebAssembly dependencies.
- **Structured ROI extraction:** Target bounding boxes crop sub-canvases and run targeted character-whitelisted OCR for high-accuracy key-value table extraction.

Out of scope for this version: Cloud OCR fallbacks, multi-column flow re-layout, reading every page of a PDF in one go, password-protected PDFs, handwriting neural transformer models (e.g. TrOCR), or direct editing of PDF vectors.

## Architecture

TypeScript + Vite, no external UI framework.

- **PDF Module (`src/pdf/reader.ts`):** Uses `pdfjs-dist` to parse documents. Evaluates `page.getTextContent()` transforms; if a page holds more than five characters, it bypasses OCR. Pieces on one line are joined, with a space only where the page leaves a gap. Otherwise, renders pages to an off-screen canvas at scale 2.0.
- **Vision & Preprocessing (`src/vision/`):**
  - `homography.ts`: Solves the 8x8 linear system via Gaussian elimination with partial pivoting to calculate 3x3 perspective transformation matrices.
  - `warp.ts`: Implements inverse mapping with bilinear interpolation over canvas `ImageData`.
  - `preprocess.ts`: Rec. 601 grayscale, contrast stretching, and midpoint-stabilized Otsu threshold binarization. Before a whole page is read, `removeRuledLines` erases long thin lines from a copy and the copy is enlarged 1.5 times: with the lines left in, the engine dropped entire table rows (92 of 136 words found, against 127 without them).
- **OCR Worker Client (`src/ocr/client.ts`):** Wraps `tesseract.js` worker lifecycle with local `./tessdata` paths, progress dispatching, and field whitelist parameters. `corePath` is the directory, so the library picks the SIMD or the plain engine. Pages and fields are both read as a single block, row by row: automatic segmentation dropped whole label columns from forms. Fields limited to digits or Latin letters are read with the English data alone (77 of 80 test values right, against 74 with Korean and English).
- **Template Manager (`src/template/manager.ts`):** Normalizes bounding boxes (0.0 to 1.0), handles JSON schema serialization, and generates CSV/JSON exports.
- **Main Viewport & Overlay (`src/main.ts`):** Synchronizes canvas zoom, draggable warp pins, ROI rectangle drawing, and UI tabs. The canvas and the overlay share one box (`.doc-stage`), so marks stay on the page at any zoom. Dragging uses pointer events (mouse, touch, pen). A new file replaces the open one only after it has loaded, and results of a page that is no longer shown are dropped.
- **Sample (`public/sample-invoice.png`):** A committed picture drawn by `scripts/draw-sample.mjs` with the site's Pretendard, so it looks and reads the same on every device. Its boxes are in `src/ui/sample.ts`.
- **Assets (`scripts/setup-assets.mjs`):** Rebuilds `public/tessdata` and `public/pdf` from `node_modules` and fails when a file is missing.

## Verification

- **Unit tests (`vitest`):** Verifies homography calculation, matrix inversion, Otsu thresholding on bimodal distributions, erasing ruled lines without touching letters or dark cells, PDF direct text coordinate extraction and word joining, and template round-trip serialization.
- **E2E tests (`playwright`):** Verifies page loading on port 4180, presence of `../../` back link, zero horizontal scrolling at 360px viewport width, and no outside requests. Checks that marks sit on the page through zooming and resizing, that boxes and corners can be dragged by mouse and by touch, that the sample and its four fields are read correctly with nothing left in browser storage, that a Korean PDF without embedded fonts is read page by page, that an unreadable file leaves the open document alone, and that a filter keeps a straightened page.
