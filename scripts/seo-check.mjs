import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dist = process.argv[2] ?? 'dist';
const basePath = '/Curriculum-ATS-Generator/';
let failures = 0;

function check(condition, message) {
  if (condition) {
    console.log(`  ok   ${message}`);
  } else {
    failures += 1;
    console.error(`  FAIL ${message}`);
  }
}

function read(path) {
  return readFileSync(join(dist, path), 'utf8');
}

function hasMeta(html, attribute, value) {
  return new RegExp(`<meta[^>]+${attribute}=["']${value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["'][^>]*>`, 'i').test(
    html,
  );
}

function metaContent(html, name) {
  const pattern = new RegExp(
    `<meta[^>]+(?:name|property)=["']${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["'][^>]+content=["']([^"']+)["']`,
    'i',
  );
  return pattern.exec(html)?.[1] ?? '';
}

function jsonLd(html) {
  const match = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/i.exec(html);
  if (!match) return null;
  try {
    return JSON.parse(match[1]);
  } catch (error) {
    console.error(`JSON-LD inválido: ${error.message}`);
    return null;
  }
}

function graphTypes(value) {
  const graph = value?.['@graph'];
  return Array.isArray(graph) ? graph.map((node) => node?.['@type']).filter(Boolean) : [];
}

console.log('SEO check');
const index = read('index.html');
const canonical = 'https://moyajosedev.github.io/Curriculum-ATS-Generator/';

check(index.includes('<h1'), 'home tiene H1 estático de fallback');
check(index.includes('Generador de CV ATS gratis'), 'home incluye keyword principal');
check(index.includes(canonical), 'canonical de la home');
check(/<title>[^<]*ATS[^<]*<\/title>/i.test(index), 'title contiene ATS');
check((metaContent(index, 'description') ?? '').length >= 80, 'description presente');
check(metaContent(index, 'og:image') === `${canonical}og-image.png`, 'og:image absoluta');
check(metaContent(index, 'twitter:card') === 'summary_large_image', 'Twitter card large');
check(hasMeta(index, 'name', 'robots'), 'meta robots');
check(!index.includes('%BASE_URL%'), 'sin placeholders BASE_URL');
check(!index.includes('vercel.app'), 'sin URLs de Vercel');

const homeLd = jsonLd(index);
check(Boolean(homeLd), 'JSON-LD de home parseable');
check(graphTypes(homeLd).includes('WebApplication'), 'JSON-LD WebApplication');
check(graphTypes(homeLd).includes('WebSite'), 'JSON-LD WebSite');
check(graphTypes(homeLd).includes('Person'), 'JSON-LD Person');

for (const file of ['favicon.svg', 'favicon-32.png', 'apple-touch-icon.png', 'og-image.png', 'site.webmanifest', 'guia.html', 'guia.css', '404.html', 'llms.txt']) {
  check(existsSync(join(dist, file)), `asset ${file}`);
}

const assetRefs = [...index.matchAll(/(?:src|href)="(\/[^"]+\.(?:js|css))"/g)].map((match) => match[1]);
for (const ref of assetRefs) {
  const relative = ref.startsWith(basePath) ? ref.slice(basePath.length) : ref.replace(/^\//, '');
  check(existsSync(join(dist, relative)), `asset referenciado ${ref}`);
}

const guide = read('guia.html');
check(guide.includes(`${canonical}guia.html`), 'canonical de la guía');
check(/<h1[^>]*>/.test(guide), 'guía tiene H1');
check(metaContent(guide, 'og:image') === `${canonical}og-image.png`, 'og:image de la guía');
const guideLd = jsonLd(guide);
check(Boolean(guideLd), 'JSON-LD de guía parseable');
for (const type of ['Article', 'FAQPage', 'BreadcrumbList']) {
  check(graphTypes(guideLd).includes(type), `JSON-LD ${type}`);
}

const sitemap = read('sitemap.xml');
check(sitemap.includes(`${canonical}</loc>`), 'sitemap incluye la home');
check(sitemap.includes(`${canonical}guia.html</loc>`), 'sitemap incluye la guía');
check(!sitemap.includes('vercel.app'), 'sitemap sin Vercel');

const robots = read('robots.txt');
check(robots.includes(`${canonical}sitemap.xml`), 'robots apunta al sitemap');

const manifest = JSON.parse(read('site.webmanifest'));
check(Boolean(manifest.name && manifest.start_url && Array.isArray(manifest.icons)), 'manifest válido');
for (const icon of manifest.icons ?? []) {
  check(existsSync(join(dist, icon.src)), `icono ${icon.src}`);
}

const png = readFileSync(join(dist, 'og-image.png'));
const width = png.readUInt32BE(16);
const height = png.readUInt32BE(20);
check(width === 1200 && height === 630, `og-image ${width}x${height}`);

const schema = JSON.parse(read('cv.schema.json'));
check(String(schema.$schema).includes('2020-12'), 'JSON Schema 2020-12');
check(schema.$id === `${canonical}cv.schema.json`, 'schema $id canónico');

console.log(failures === 0 ? '\nSEO OK' : `\n${failures} problema(s) de SEO`);
process.exit(failures === 0 ? 0 : 1);
