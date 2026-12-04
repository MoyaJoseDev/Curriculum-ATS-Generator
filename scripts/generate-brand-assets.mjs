import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { chromium } from 'playwright-core';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const publicDir = join(root, 'public');

const candidates = [
  process.env.CHROME_PATH,
  join(process.env.LOCALAPPDATA ?? '', 'ms-playwright', 'chromium-1255', 'chrome-win64', 'chrome.exe'),
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
].filter(Boolean);
const executablePath = candidates.find((candidate) => existsSync(candidate));

if (!executablePath) {
  console.error('No se encontró Chrome/Chromium. Definí CHROME_PATH.');
  process.exit(1);
}

const browser = await chromium.launch({ executablePath, headless: true });

const ICON_HTML = `<!doctype html>
<html><head><meta charset="utf-8"><style>
  * { box-sizing: border-box; }
  html, body { margin: 0; width: 100%; height: 100%; }
  body { display: grid; place-items: center; background: #2f6f62; }
  .mark { width: 100%; height: 100%; display: grid; place-items: center; background: #2f6f62; }
  svg { width: 72%; height: 72%; }
</style></head>
<body><div class="mark">
  <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <path d="M22 14h38l18 18v54H22z" fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>
    <path d="M60 14v18h18" fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>
    <path d="M34 44h30M34 56h30M34 68h18" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
  </svg>
</div></body></html>`;

const OG_HTML = `<!doctype html>
<html><head><meta charset="utf-8"><style>
  * { box-sizing: border-box; }
  html, body { margin: 0; width: 1200px; height: 630px; }
  body {
    position: relative;
    overflow: hidden;
    background: #f5f2ec;
    color: #1c1b18;
    font-family: 'Segoe UI', Inter, Arial, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .bg {
    position: absolute; inset: 0;
    background:
      radial-gradient(circle at 88% 8%, rgba(47,111,98,.18), transparent 34%),
      radial-gradient(circle at 4% 100%, rgba(47,111,98,.10), transparent 32%);
  }
  .grid {
    position: absolute; inset: 0;
    background-image: radial-gradient(circle, rgba(28,27,24,.10) 1px, transparent 1px);
    background-size: 22px 22px;
    mask-image: linear-gradient(90deg, transparent 0%, #000 35%, #000 100%);
    opacity: .55;
  }
  .content {
    position: relative; z-index: 2;
    display: flex; flex-direction: column;
    justify-content: space-between;
    width: 720px; height: 100%;
    padding: 58px 0 52px 66px;
  }
  .brand { display: flex; align-items: center; gap: 14px; }
  .mark {
    display: grid; place-items: center;
    width: 50px; height: 50px; border-radius: 13px;
    background: #2f6f62; color: #fff;
    font-size: 17px; font-weight: 800; letter-spacing: -.03em;
    box-shadow: 0 12px 30px -14px rgba(47,111,98,.9);
  }
  .brand-name { font-size: 18px; font-weight: 800; letter-spacing: -.02em; }
  .brand-sub { margin-top: 2px; color: #746e63; font-size: 12px; font-weight: 500; }
  h1 {
    margin: 0;
    font-size: 66px;
    line-height: .98;
    letter-spacing: -.045em;
    font-weight: 800;
    max-width: 640px;
  }
  h1 em { font-style: normal; color: #2f6f62; }
  .lead {
    margin-top: 22px;
    max-width: 560px;
    color: #4b4740;
    font-size: 20px;
    line-height: 1.45;
  }
  .pills { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 26px; }
  .pill {
    padding: 7px 12px;
    border: 1px solid #ded8cc;
    border-radius: 999px;
    background: #fffdf9;
    color: #2f6f62;
    font-size: 12.5px;
    font-weight: 700;
  }
  .foot { color: #746e63; font-size: 13px; font-weight: 600; }
  .sheet {
    position: absolute;
    z-index: 3;
    top: 72px; right: 74px;
    width: 318px; height: 486px;
    padding: 30px 28px;
    border-radius: 5px;
    background: #fff;
    box-shadow: 0 3px 8px rgba(28,27,24,.10), 0 34px 70px -30px rgba(28,27,24,.55);
    transform: rotate(-2.2deg);
  }
  .sheet::before {
    content: ''; position: absolute; top: 0; left: 0; width: 100%; height: 6px;
    background: #2f6f62; border-radius: 5px 5px 0 0;
  }
  .doc-name { width: 58%; height: 13px; border-radius: 3px; background: #1c1b18; }
  .doc-role { width: 42%; height: 7px; margin-top: 8px; border-radius: 2px; background: #bdb7aa; }
  .doc-rule { width: 100%; height: 1px; margin: 17px 0 16px; background: #ded8cc; }
  .doc-heading { width: 34%; height: 8px; margin-bottom: 9px; border-radius: 2px; background: #2f6f62; }
  .doc-line { width: 100%; height: 5px; margin-bottom: 6px; border-radius: 2px; background: #ddd8ce; }
  .doc-line.short { width: 72%; }
  .doc-bullet { display: flex; gap: 7px; align-items: flex-start; margin: 7px 0; }
  .doc-bullet i { width: 5px; height: 5px; margin-top: 2px; border-radius: 50%; background: #2f6f62; flex: none; }
  .doc-bullet span { flex: 1; height: 5px; border-radius: 2px; background: #d7d2c7; }
  .doc-bullet:nth-child(2) span { width: 84%; }
  .doc-bullet:nth-child(3) span { width: 68%; }
  .badge {
    position: absolute; right: 62px; bottom: 64px; z-index: 4;
    display: flex; align-items: center; gap: 8px;
    padding: 10px 14px;
    border-radius: 10px;
    background: #1c1b18; color: #fff;
    font-size: 12px; font-weight: 700;
    box-shadow: 0 18px 34px -20px rgba(0,0,0,.7);
  }
  .badge b { width: 8px; height: 8px; border-radius: 50%; background: #7fbfae; }
</style></head>
<body>
  <div class="bg"></div><div class="grid"></div>
  <div class="content">
    <div>
      <div class="brand">
        <div class="mark">CV</div>
        <div>
          <div class="brand-name">CV ATS</div>
          <div class="brand-sub">Generador de currículums</div>
        </div>
      </div>
      <h1 style="margin-top:52px">Currículums que <em>sí pasan</em> los filtros.</h1>
      <p class="lead">Plantillas ATS, editor visual y PDF con texto real. Todo en tu navegador, sin registro.</p>
      <div class="pills">
        <span class="pill">100 % local</span>
        <span class="pill">PDF con texto</span>
        <span class="pill">Gratis</span>
      </div>
    </div>
    <div class="foot">moyajosedev.github.io/Curriculum-ATS-Generator</div>
  </div>
  <div class="sheet">
    <div class="doc-name"></div>
    <div class="doc-role"></div>
    <div class="doc-rule"></div>
    <div class="doc-heading"></div>
    <div class="doc-line"></div>
    <div class="doc-line"></div>
    <div class="doc-line short"></div>
    <div class="doc-heading" style="margin-top:18px"></div>
    <div class="doc-bullet"><i></i><span></span></div>
    <div class="doc-bullet"><i></i><span></span></div>
    <div class="doc-bullet"><i></i><span></span></div>
    <div class="doc-heading" style="margin-top:18px"></div>
    <div class="doc-line"></div>
    <div class="doc-line short"></div>
  </div>
  <div class="badge"><b></b> Compatible con ATS</div>
</body></html>`;

async function shot(html, width, height, path) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: 'load' });
  await page.screenshot({ path, type: 'png' });
  await page.close();
  console.log(`  ${path}`);
}

console.log('Generando assets de marca:');
await shot(OG_HTML, 1200, 630, join(publicDir, 'og-image.png'));
for (const [size, name] of [
  [512, 'icon-512.png'],
  [192, 'icon-192.png'],
  [180, 'apple-touch-icon.png'],
  [32, 'favicon-32.png'],
]) {
  await shot(ICON_HTML, size, size, join(publicDir, name));
}

await browser.close();
console.log('Listo.');
