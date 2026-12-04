# CV ATS

Generador de currículums **compatibles con ATS**, con editor visual, contrato JSON validado y exportación a **PDF con texto real**. Todo se procesa en el navegador: sin cuentas, sin servidores y sin telemetría.

**Demo:** https://moyajosedev.github.io/Curriculum-ATS-Generator/  
**Guía SEO:** https://moyajosedev.github.io/Curriculum-ATS-Generator/guia.html  
**Repositorio:** https://github.com/MoyaJoseDev/Curriculum-ATS-Generator

> La diferencia clave: el PDF se genera con el motor de impresión del navegador, no rasterizando el DOM. El texto se puede seleccionar, copiar y extraer, que es exactamente lo que necesitan los ATS.

## Funcionalidades

- **Editor por formularios** para datos personales, perfil, experiencia, educación, habilidades, idiomas, certificaciones y proyectos.
- **Tres plantillas ATS** de una columna: Profesional, Moderno y Clásico. Color de acento, densidad y escala tipográfica configurables.
- **Vista previa A4 real** con zoom, conteo de páginas y edición directa sobre el CV.
- **JSON v2 tolerante**: acepta bloques ```json, alias (`basics`, `work`, `summary`…), strings donde se esperan arrays y fechas libres. Valida con errores por ruta y conserva campos desconocidos.
- **Exportación/importación JSON** del CV actual, plantilla vacía y prompt listo para IA.
- **Autosave local** con restauración al recargar y tema claro/oscuro.
- **i18n completa** en español, inglés y portugués. El idioma de la interfaz es independiente del idioma del CV.
- **Accesibilidad**: navegación por teclado, roles ARIA, foco visible y `prefers-reduced-motion`.
- **Privacidad**: `localStorage` únicamente; nada sale del dispositivo.
- **SEO**: metadatos, canonical, Open Graph, Twitter Card, JSON-LD (`WebApplication`, `Article`, `FAQPage`, `HowTo`), sitemap, robots, imagen social y guía indexable.

## Stack

- [Vite 7](https://vite.dev/) + React 19 + TypeScript 5.9 (strict)
- CSS propio con tokens y hoja A4 en unidades de impresión
- [Vitest](https://vitest.dev/) para el contrato JSON
- `playwright-core` + `pdfjs-dist` para QA de navegador y verificación de texto del PDF

## Desarrollo

```bash
npm install
npm run dev        # http://localhost:5173
npm run typecheck  # TypeScript strict
npm run test       # 29 tests del normalizador, validador y JSON Schema
npm run build      # tsc -b && vite build
npm run preview    # sirve dist/
```

### QA completo

Con `npm run preview` corriendo en el puerto 4173:

```bash
npm run qa        # navegador real: render, JSON, XSS, autosave, móvil, tema oscuro
npm run qa:pdf    # extrae texto de qa-cv.pdf y verifica que sea ATS-readable
npm run seo:check # valida canonical, OG, JSON-LD, sitemap, assets y schema
npm run assets    # regenera og-image.png, iconos y favicons
```

`npm run qa` usa el Chromium de Playwright si existe en `%LOCALAPPDATA%\ms-playwright`. Si no, definí `CHROME_PATH` con la ruta a Chrome/Chromium/Edge.

## Contrato JSON v2

El schema está en [`public/cv.schema.json`](public/cv.schema.json). Ejemplo mínimo:

```json
{
  "schemaVersion": 2,
  "cvLanguage": "es",
  "personalInfo": {
    "fullName": "Ana Pérez",
    "jobTitle": "Backend Engineer",
    "phone": "+34 600 000 000",
    "email": "ana@example.com",
    "location": "Madrid, España",
    "linkedin": "linkedin.com/in/anaperez",
    "website": "anaperez.dev"
  },
  "profile": "Ingeniera backend con 5 años de experiencia...",
  "experience": [
    {
      "title": "Backend Engineer",
      "company": "Acme",
      "location": "Madrid",
      "startDate": "2022",
      "endDate": "Presente",
      "achievements": ["Reduje la latencia p95 un 40 %."]
    }
  ],
  "education": [
    {
      "degree": "Ingeniería Informática",
      "institution": "UCM",
      "location": "Madrid",
      "startDate": "2018",
      "endDate": "2022",
      "details": ""
    }
  ],
  "skills": ["TypeScript", "PostgreSQL", "Docker"],
  "languages": [{ "language": "Español", "level": "Nativo" }],
  "certifications": [{ "name": "AWS SAA", "issuer": "AWS", "date": "2024", "url": "" }],
  "projects": [
    {
      "name": "API de métricas",
      "description": "Servicio open source...",
      "url": "github.com/ana/metrics",
      "technologies": ["TypeScript"]
    }
  ],
  "sectionOrder": ["profile", "experience", "education", "skills", "languages", "certifications", "projects"],
  "hiddenSections": [],
  "design": { "template": "professional", "accent": "#2F6F62", "density": "normal", "fontScale": 1 }
}
```

Reglas de aceptación:

- Se aceptan fences ```` ```json ````, BOM y texto alrededor del objeto.
- Alias: `basics`/`personal`, `name`/`fullName`, `title`/`jobTitle`, `summary`/`profile`, `work`/`experience`, `studies`/`education`, `school`/`institution`.
- `skills`, `achievements` y `technologies` aceptan string separado por comas o saltos de línea.
- `languages` acepta `"Inglés (C1)"`; `certifications` acepta strings u objetos.
- Una sección oculta con datos se vuelve a mostrar automáticamente (con aviso), para que nada desaparezca en silencio.
- Los campos desconocidos se conservan en `extra` para que el round-trip no pierda información.
- Las URLs se sanean: solo `http(s)` y `mailto`; `javascript:`, `data:` y similares se descartan.

## Estructura

```
src/
  components/   TopBar, Sidebar, ContentPanel, DesignPanel, JsonPanel, PreviewStage, CvPreview, ui
  lib/          schema, i18n, sample, storage, aiPrompt, pdf, utils
  styles/       tokens, base, app, cv, print
  types.ts      contrato CvData / ParseResult
public/         cv.schema.json, guia.html, guia.css, 404.html, OG/favicons, robots.txt, sitemap.xml
scripts/        qa.mjs, pdf-text.mjs, generate-brand-assets.mjs, hash-jsonld.mjs
.github/        workflows/deploy-pages.yml
```

## Despliegue en GitHub Pages

El deploy es automático con GitHub Actions (`.github/workflows/deploy-pages.yml`):

1. Push a `main`.
2. El workflow instala dependencias, corre `typecheck`, tests y build con `BASE_PATH=/Curriculum-ATS-Generator/`.
3. Publica `dist/` en GitHub Pages.

El repo ya está configurado con **Settings → Pages → Source: GitHub Actions**. Si se recrea el repositorio, hay que volver a seleccionar esa opción una vez. El workflow define `pages: write` e `id-token: write`.

Para probar el subpath localmente:

```powershell
$env:BASE_PATH='/Curriculum-ATS-Generator/'
npm run build
npm run preview
# abrir http://localhost:4173/Curriculum-ATS-Generator/
```

Sin `BASE_PATH`, el build usa `/` para desarrollo local.

`vercel.json` queda como configuración opcional para Vercel (cabeceras CSP, `nosniff`, cache de assets). GitHub Pages no aplica esas cabeceras.

### SEO y indexación

Implementado en el repo:

- `index.html`: title/description, canonical, Open Graph, Twitter Card, JSON-LD, H1 de fallback y enlace a la guía.
- `public/guia.html`: artículo pilar con FAQ, pasos, enlaces internos y JSON-LD (`Article`, `FAQPage`, `HowTo`, `BreadcrumbList`).
- `public/sitemap.xml` y `public/robots.txt` apuntando al dominio de GitHub Pages.
- `public/og-image.png` (1200×630), favicons y `site.webmanifest`.
- Enlaces internos app ↔ guía.

Para completar la indexación (requiere tu cuenta):

1. Google Search Console → agregar propiedad `https://moyajosedev.github.io/Curriculum-ATS-Generator/`.
2. Verificar con el archivo HTML (descargarlo a `public/` y redeploy) o con la etiqueta meta.
3. Enviar `sitemap.xml` y pedir indexación de la home y de `guia.html`.
4. Repetir en Bing Webmaster Tools.

Ninguna optimización on-page garantiza el primer puesto: el ranking depende también de autoridad, backlinks, competencia y comportamiento de búsqueda. El repo deja la base técnica y el contenido listos; Search Console y los enlaces externos son el siguiente paso.

En GitHub Pages, el `robots.txt` de un project site se sirve bajo el subpath y no reemplaza al `robots.txt` del dominio (`moyajosedev.github.io`). Por eso el sitemap debe enviarse manualmente en Search Console. Si más adelante usás un dominio propio, actualizá canonical, OG, sitemap y robots.

## Privacidad y licencia

Los datos del CV se guardan solo en `localStorage`. No hay backend ni analítica. El proyecto se distribuye para uso personal; la redistribución comercial requiere autorización.

Hecho por [MoyaJoseDev](https://github.com/MoyaJoseDev).
