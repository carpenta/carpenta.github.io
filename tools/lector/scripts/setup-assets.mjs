// Copies what the page loads at run time (the OCR engine, its language data, the PDF worker and the PDF character maps)
// from node_modules into public/, so everything is served from this site. A missing file stops the build.
import { cp, copyFile, mkdir, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const modules = join(root, 'node_modules');
const tessdata = join(root, 'public/tessdata');
const pdf = join(root, 'public/pdf');

for (const dir of [tessdata, pdf]) {
  await rm(dir, { recursive: true, force: true });
  await mkdir(dir, { recursive: true });
}

// The .wasm.js files carry the WebAssembly inside them. Browsers with SIMD load the first, the others the second.
for (const [from, to] of [
  ['tesseract.js/dist/worker.min.js', join(tessdata, 'worker.min.js')],
  ['tesseract.js-core/tesseract-core-simd-lstm.wasm.js', join(tessdata, 'tesseract-core-simd-lstm.wasm.js')],
  ['tesseract.js-core/tesseract-core-lstm.wasm.js', join(tessdata, 'tesseract-core-lstm.wasm.js')],
  ['@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz', join(tessdata, 'eng.traineddata.gz')],
  ['@tesseract.js-data/kor/4.0.0_best_int/kor.traineddata.gz', join(tessdata, 'kor.traineddata.gz')],
  ['pdfjs-dist/build/pdf.worker.min.mjs', join(pdf, 'pdf.worker.min.mjs')],
]) await copyFile(join(modules, from), to);

// Korean PDFs that name a font without embedding it can only be read with these.
for (const dir of ['cmaps', 'standard_fonts']) await cp(join(modules, 'pdfjs-dist', dir), join(pdf, dir), { recursive: true });

console.log('✓ Lector assets ready in public/tessdata and public/pdf');
