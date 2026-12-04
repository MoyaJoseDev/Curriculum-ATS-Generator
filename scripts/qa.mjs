import { chromium } from 'playwright-core';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { existsSync, writeFileSync } from 'node:fs';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const chromeCandidates = [
  process.env.CHROME_PATH,
  join(process.env.LOCALAPPDATA ?? '', 'ms-playwright', 'chromium-1255', 'chrome-win64', 'chrome.exe'),
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
].filter(Boolean);
const chromePath = chromeCandidates.find((candidate) => existsSync(candidate));
if (!chromePath) {
  console.error('No se encontró Chrome/Chromium. Definí CHROME_PATH con la ruta al ejecutable.');
  process.exit(1);
}

const BASE = process.env.QA_URL ?? 'http://localhost:4173/';
const errors = [];
let failures = 0;

function check(condition, message) {
  if (condition) {
    console.log(`  ok   ${message}`);
  } else {
    failures += 1;
    console.error(`  FAIL ${message}`);
  }
}

const browser = await chromium.launch({ executablePath: chromePath, headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
const page = await context.newPage();

page.on('console', (message) => {
  if (message.type() === 'error') errors.push(`console: ${message.text()}`);
});
page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));

console.log('Desktop');
await page.goto(BASE, { waitUntil: 'networkidle' });
await page.waitForSelector('.cv .cv-name');

const initial = await page.evaluate(() => ({
  name: document.querySelector('.cv-name')?.textContent?.trim(),
  sections: document.querySelectorAll('.cv-section').length,
  sidebar: Boolean(document.querySelector('.sidebar')),
  stage: Boolean(document.querySelector('.stage')),
  title: document.title,
}));

check(Boolean(initial.name), `CV name rendered (${initial.name})`);
check(initial.sections >= 5, `sections rendered (${initial.sections})`);
check(initial.sidebar && initial.stage, 'sidebar and preview present');
check(initial.title.includes('CV ATS'), 'document title');

// Tabs + navegación por teclado
await page.getByRole('tab', { name: 'Contenido' }).focus();
await page.keyboard.press('ArrowRight');
const keyboardTab = await page.locator('.tabs__item.is-active').textContent();
check(keyboardTab === 'Diseño', `arrow keys move tabs (${keyboardTab})`);
check(await page.locator('.template-grid').isVisible(), 'design panel visible');

// Plantillas, acento y densidad
await page.getByRole('button', { name: /Moderno/ }).click();
check(await page.locator('.cv').evaluate((el) => el.classList.contains('cv--modern')), 'modern template applies');
await page.locator('.accent-swatch').nth(1).click();
check(
  (await page.locator('.cv').evaluate((el) => el.style.getPropertyValue('--cv-accent'))) === '#1D4ED8',
  'accent color applies',
);
await page.getByRole('button', { name: 'Compacta' }).click();
check((await page.locator('.cv').getAttribute('data-density')) === 'compact', 'density applies');
await page.getByRole('button', { name: /Profesional/ }).click();
await page.locator('.accent-swatch').first().click();
await page.getByRole('button', { name: 'Normal', exact: true }).click();

await page.getByRole('tab', { name: 'JSON' }).click();
check(await page.locator('.json-textarea').isVisible(), 'json panel visible');

// JSON con fences + coerción + sección oculta con datos
const fenced = `\`\`\`json
{
  "basics": { "name": "Ana Pérez", "title": "Backend Engineer", "email": "ana@example.com", "location": "Madrid" },
  "summary": "Ingeniera backend con foco en APIs y datos.",
  "experience": [{ "position": "Backend Engineer", "employer": "Acme", "start": "2022", "end": "Presente", "highlights": "Reduje latencia un 40%\\nLideré 4 personas" }],
  "education": [{ "degree": "Ingeniería Informática", "school": "UCM", "year": "2022" }],
  "skills": "Python, PostgreSQL, Docker",
  "languages": ["Inglés (C1)", "Español (Nativo)"],
  "certifications": ["AWS SAA"],
  "projects": [{ "title": "API", "description": "Servicio de ejemplo", "technologies": "TypeScript, Fastify" }],
  "hiddenSections": ["languages"]
}
\`\`\``;

await page.locator('.json-textarea').fill(fenced);
await page.waitForTimeout(700);
const badge = await page.locator('.json-status .badge').first().textContent();
check((badge ?? '').toLowerCase().includes('válido'), `fenced JSON validates (${badge})`);
await page.locator('.json-actions .btn--primary').click();
await page.waitForTimeout(350);

const applied = await page.evaluate(() => ({
  name: document.querySelector('.cv-name')?.textContent?.trim(),
  languages: document.querySelectorAll('.cv-languages li').length,
  certs: document.querySelectorAll('.cv-certifications li').length,
  skills: document.querySelectorAll('.cv-skills li').length,
  subtitle: document.querySelector('.cv-role')?.textContent?.trim(),
}));

check(applied.name === 'Ana Pérez', `JSON applied (${applied.name})`);
check(applied.languages === 2, `coerced languages and auto-unhid section (${applied.languages})`);
check(applied.certs === 1, `string certifications coerced (${applied.certs})`);
check(applied.skills === 3, `comma string skills coerced (${applied.skills})`);
check(applied.subtitle === 'Backend Engineer', 'alias basics.title -> jobTitle');

// XSS: React debe escapar y no inyectar nodos
const xss = `{
  "personalInfo": { "fullName": "<img src=x onerror=\\"window.__xss=1\\">", "email": "x@y.com" },
  "profile": "<script>window.__xss=2</script>",
  "experience": [], "education": [], "skills": [], "languages": [], "certifications": [], "projects": [],
  "sectionOrder": ["profile","experience","education","skills","languages","certifications","projects"],
  "hiddenSections": [], "design": { "template": "professional", "accent": "#2F6F62", "density": "normal", "fontScale": 1 }
}`;
await page.locator('.json-textarea').fill(xss);
await page.waitForTimeout(700);
await page.locator('.json-actions .btn--primary').click();
await page.waitForTimeout(250);
const xssResult = await page.evaluate(() => ({
  flag: window.__xss,
  imgs: document.querySelectorAll('.cv-name img, .cv-profile img, .cv-profile script').length,
  name: document.querySelector('.cv-name')?.textContent ?? '',
}));
check(xssResult.flag === undefined, 'no XSS execution');
check(xssResult.imgs === 0, 'no injected nodes in preview');
check(xssResult.name.includes('<img'), 'dangerous markup is rendered as text');

// Autosave + reload
await page.waitForTimeout(800);
await page.reload({ waitUntil: 'networkidle' });
const persisted = await page.locator('.cv-name').textContent();
check((persisted ?? '').includes('<img'), 'autosave persists data after reload');

// Restaurar un CV limpio para la captura
await page.getByRole('tab', { name: 'JSON' }).click();

// El botón Aplicar debe validar el texto actual, no el resultado debounced.
const race = `{
  "personalInfo": { "fullName": "Carrera Test", "email": "race@example.com" },
  "experience": [], "education": [], "skills": [], "languages": [], "certifications": [], "projects": [],
  "sectionOrder": ["profile","experience","education","skills","languages","certifications","projects"],
  "hiddenSections": [], "design": { "template": "professional", "accent": "#2F6F62", "density": "normal", "fontScale": 1 }
}`;
await page.locator('.json-textarea').fill(race);
await page.locator('.json-actions .btn--primary').click();
await page.waitForTimeout(250);
const racedName = await page.locator('.cv-name').textContent();
check(racedName === 'Carrera Test', `apply uses current text, not stale validation (${racedName})`);

const clean = `{
  "personalInfo": { "fullName": "Ana Pérez", "jobTitle": "Backend Engineer", "phone": "+34 600 000 000", "email": "ana@example.com", "location": "Madrid, España", "linkedin": "linkedin.com/in/anaperez", "website": "anaperez.dev" },
  "profile": "Ingeniera backend con 5 años de experiencia diseñando APIs y sistemas de datos. Me obsesiona el código claro, los tests y la observabilidad.",
  "experience": [
    { "title": "Backend Engineer", "company": "Acme", "location": "Madrid", "startDate": "2022", "endDate": "Presente", "achievements": ["Reduje la latencia p95 de la API un 40 %.", "Lideré la migración a PostgreSQL 16 sin downtime.", "Diseñé el sistema de colas que procesa 2M de eventos al día."] }
  ],
  "education": [{ "degree": "Ingeniería Informática", "institution": "Universidad Complutense de Madrid", "location": "Madrid", "startDate": "2018", "endDate": "2022", "details": "" }],
  "skills": ["TypeScript", "Node.js", "PostgreSQL", "Docker", "AWS", "Redis"],
  "languages": [{ "language": "Español", "level": "Nativo" }, { "language": "Inglés", "level": "C1" }],
  "certifications": [{ "name": "AWS Solutions Architect", "issuer": "AWS", "date": "2024", "url": "" }],
  "projects": [{ "name": "API de métricas", "description": "Servicio open source para agregar métricas de producto.", "url": "github.com/ana/metrics", "technologies": ["TypeScript", "Fastify"] }],
  "sectionOrder": ["profile","experience","education","skills","languages","certifications","projects"],
  "hiddenSections": [],
  "design": { "template": "professional", "accent": "#2F6F62", "density": "normal", "fontScale": 1 }
}`;
await page.locator('.json-textarea').fill(clean);
await page.waitForTimeout(700);
await page.locator('.json-actions .btn--primary').click();
await page.waitForTimeout(500);

// Idioma de UI vs idioma del CV: cambiar la UI no debe reescribir el CV.
await page.locator('.locale-select select').selectOption('en');
await page.waitForTimeout(200);
const languageSplit = await page.evaluate(() => ({
  tab: document.querySelector('.tabs__item')?.textContent?.trim(),
  cvHeading: document.querySelector('.cv-section__title')?.textContent?.trim(),
  name: document.querySelector('.cv-name')?.textContent?.trim(),
}));
check(languageSplit.tab === 'Content', `UI language changes (${languageSplit.tab})`);
check(languageSplit.cvHeading === 'PERFIL', `CV language stays independent (${languageSplit.cvHeading})`);
check(languageSplit.name === 'Ana Pérez', 'CV content is not overwritten by UI language');
await page.locator('.locale-select select').selectOption('es');
await page.waitForTimeout(200);

// Edición directa en la vista previa + sincronización con el formulario.
await page.getByRole('button', { name: 'Editar CV' }).click();
const editable = await page.locator('.cv-name').getAttribute('contenteditable');
check(editable === 'true', 'preview edit mode enables contenteditable');
await page.locator('.cv-name').fill('Ana Pérez Editada');
await page.keyboard.press('Tab');
await page.getByRole('tab', { name: 'Contenido' }).click();
await page.waitForTimeout(200);
const syncedName = await page.locator('.field input').first().inputValue();
check(syncedName === 'Ana Pérez Editada', `preview edit syncs to form (${syncedName})`);
await page.locator('.cv-name').fill('Ana Pérez');
await page.keyboard.press('Tab');
await page.getByRole('button', { name: 'Listo' }).click();
await page.waitForTimeout(750);
await page.screenshot({ path: join(root, 'qa-desktop.png'), fullPage: false });

// PDF de texto real
await page.pdf({ path: join(root, 'qa-cv.pdf'), format: 'A4', printBackground: true, preferCSSPageSize: true });

// Móvil: por defecto abre el editor, sin scroll horizontal
const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
mobile.on('pageerror', (error) => errors.push(`mobile pageerror: ${error.message}`));
await mobile.goto(BASE, { waitUntil: 'networkidle' });
await mobile.waitForSelector('.sidebar .section-card');
const mobileEditMetrics = await mobile.evaluate(() => ({
  scrollWidth: document.documentElement.scrollWidth,
  innerWidth: window.innerWidth,
  mobileToggle: Boolean(document.querySelector('.topbar__center .segmented')),
  stageHidden: getComputedStyle(document.querySelector('.stage')).display === 'none',
}));
check(mobileEditMetrics.mobileToggle, 'mobile edit/preview toggle visible');
check(mobileEditMetrics.stageHidden, 'mobile starts in editor view');
check(
  mobileEditMetrics.scrollWidth <= mobileEditMetrics.innerWidth + 1,
  `editor has no horizontal overflow (${mobileEditMetrics.scrollWidth}/${mobileEditMetrics.innerWidth})`,
);
await mobile.screenshot({ path: join(root, 'qa-mobile-edit.png'), fullPage: false });

await mobile.getByRole('button', { name: 'Vista', exact: true }).click();
await mobile.waitForTimeout(350);
const mobileMetrics = await mobile.evaluate(() => ({
  scrollWidth: document.documentElement.scrollWidth,
  innerWidth: window.innerWidth,
  sheetWidth: document.querySelector('.sheet')?.getBoundingClientRect().width,
}));
check(
  mobileMetrics.scrollWidth <= mobileMetrics.innerWidth + 1,
  `preview has no horizontal overflow (${mobileMetrics.scrollWidth}/${mobileMetrics.innerWidth})`,
);
check(
  (mobileMetrics.sheetWidth ?? 0) <= mobileMetrics.innerWidth,
  `sheet fits viewport (${Math.round(mobileMetrics.sheetWidth ?? 0)})`,
);
await mobile.screenshot({ path: join(root, 'qa-mobile.png'), fullPage: false });

// Tema oscuro
await page.getByRole('button', { name: 'Cambiar tema' }).click();
await page.waitForTimeout(350);
const dark = await page.evaluate(() => ({
  theme: document.documentElement.dataset.theme,
  inputBg: getComputedStyle(document.querySelector('.field input')).backgroundColor,
}));
check(dark.theme === 'dark', 'dark theme toggles');
check(dark.inputBg === 'rgb(27, 26, 23)', `dark inputs use dark surface (${dark.inputBg})`);
await page.screenshot({ path: join(root, 'qa-dark.png'), fullPage: false });

await browser.close();

writeFileSync(join(root, 'qa-report.json'), JSON.stringify({ failures, errors }, null, 2));
if (errors.length > 0) {
  console.error('\nErrores de consola:');
  for (const error of errors) console.error(` - ${error}`);
}
console.log(`\nResultado: ${failures === 0 ? 'OK' : `${failures} fallo(s)`}${errors.length ? `, ${errors.length} error(es) de consola` : ''}`);
process.exit(failures === 0 && errors.length === 0 ? 0 : 1);
