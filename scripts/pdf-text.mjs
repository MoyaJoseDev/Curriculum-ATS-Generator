import { readFile } from 'node:fs/promises';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';

const file = process.argv[2] ?? 'qa-cv.pdf';
const data = new Uint8Array(await readFile(file));
const document = await getDocument({ data, disableWorker: true }).promise;

let text = '';
for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
  const page = await document.getPage(pageNumber);
  const content = await page.getTextContent();
  const pageText = content.items.map((item) => ('str' in item ? item.str : '')).join(' ');
  text += `${pageText}\n`;
}

const required = (process.env.PDF_TEXT_REQUIRED ?? 'Ana Pérez,Backend Engineer,EXPERIENCIA LABORAL,PostgreSQL')
  .split(',')
  .map((value) => value.trim())
  .filter(Boolean);
const missing = required.filter((needle) => !text.includes(needle));

console.log(`Páginas: ${document.numPages}`);
console.log(`Caracteres extraídos: ${text.trim().length}`);
console.log(text.trim().slice(0, 500));
console.log('');

if (missing.length > 0) {
  console.error(`Falta texto seleccionable: ${missing.join(', ')}`);
  process.exit(1);
}

console.log('OK: el PDF contiene texto real y extraíble (apto para ATS).');
