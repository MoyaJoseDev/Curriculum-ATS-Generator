import type {
  CertificationItem,
  CvData,
  CvIssue,
  Density,
  DesignSettings,
  EducationItem,
  ExperienceItem,
  IssueKind,
  LanguageItem,
  Locale,
  ParseResult,
  PersonalInfo,
  ProjectItem,
  SectionId,
  TemplateId,
} from '../types';

/** Orden canónico de las secciones del CV. */
export const SECTION_IDS: SectionId[] = [
  'profile',
  'experience',
  'education',
  'skills',
  'languages',
  'certifications',
  'projects',
];

/** Diseño por defecto del CV. */
export const DEFAULT_DESIGN: DesignSettings = {
  template: 'professional',
  accent: '#2F6F62',
  density: 'normal',
  fontScale: 1,
};

const MAX_TEXT_LENGTH = 5000;
const MAX_JSON_LENGTH = 2 * 1024 * 1024;
const MAX_SKILLS = 60;
const MIN_FONT_SCALE = 0.85;
const MAX_FONT_SCALE = 1.2;
const ACCENT_PATTERN = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const UNSAFE_OBJECT_KEYS = new Set(['__proto__', 'prototype', 'constructor']);

const SECTION_LABELS: Record<SectionId, string> = {
  profile: 'Perfil',
  experience: 'Experiencia',
  education: 'Educación',
  skills: 'Aptitudes',
  languages: 'Idiomas',
  certifications: 'Certificaciones',
  projects: 'Proyectos',
};

const TEMPLATE_IDS = new Set<string>(['professional', 'modern', 'classic']);
const DENSITY_IDS = new Set<string>(['compact', 'normal', 'relaxed']);
const LOCALE_IDS = new Set<string>(['es', 'en', 'pt']);
const SECTION_ID_SET = new Set<string>(SECTION_IDS);

const PERSONAL_ALIAS_KEYS = ['personalInfo', 'basics', 'personal', 'contact'] as const;
const ROOT_PERSONAL_TEXT_KEYS = [
  'fullName',
  'name',
  'jobTitle',
  'title',
  'role',
  'headline',
  'email',
  'phone',
  'location',
  'linkedin',
  'website',
] as const;

const KNOWN_ROOT_KEYS = new Set<string>([
  'schemaVersion',
  'cvLanguage',
  'personalInfo',
  'basics',
  'personal',
  'contact',
  'fullName',
  'name',
  'jobTitle',
  'title',
  'role',
  'headline',
  'email',
  'phone',
  'location',
  'linkedin',
  'website',
  'profile',
  'summary',
  'about',
  'experience',
  'work',
  'workExperience',
  'jobs',
  'education',
  'studies',
  'skills',
  'languages',
  'certifications',
  'projects',
  'portfolio',
  'sectionOrder',
  'hiddenSections',
  'design',
  'extra',
  '$schema',
]);

interface WarningContext {
  warnings: CvIssue[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isTemplateId(value: unknown): value is TemplateId {
  return typeof value === 'string' && TEMPLATE_IDS.has(value);
}

function isDensity(value: unknown): value is Density {
  return typeof value === 'string' && DENSITY_IDS.has(value);
}

function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && LOCALE_IDS.has(value);
}

function isSectionId(value: unknown): value is SectionId {
  return typeof value === 'string' && SECTION_ID_SET.has(value);
}

function addWarning(ctx: WarningContext, kind: IssueKind, path: string, message: string): void {
  const exists = ctx.warnings.some((issue) => issue.path === path && issue.message === message);
  if (!exists) ctx.warnings.push({ path, message, kind });
}

/** Limpia texto: quita BOM, caracteres de control y recorta a 5000 caracteres. */
function cleanText(value: string): string {
  return value.replace(/\uFEFF/g, '').replace(CONTROL_CHARS, '').trim().slice(0, MAX_TEXT_LENGTH);
}

/** Convierte valores primitivos a texto limpio. Objetos y arrays devuelven ''. */
function asText(value: unknown): string {
  if (typeof value === 'string') return cleanText(value);
  if (typeof value === 'number' || typeof value === 'boolean') return cleanText(String(value));
  return '';
}

/** Devuelve el primer valor presente de una lista de claves. */
function pickValue(record: Record<string, unknown>, keys: readonly string[]): unknown {
  for (const key of keys) {
    const value = record[key];
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return undefined;
}

function firstRootText(raw: Record<string, unknown>, keys: readonly string[]): string {
  for (const key of keys) {
    const value = raw[key];
    if (value === undefined || value === null) continue;
    const text = asText(value);
    if (text) return text;
  }
  return '';
}

function rootHasPersonal(raw: Record<string, unknown>): boolean {
  return ROOT_PERSONAL_TEXT_KEYS.some((key) => raw[key] !== undefined && raw[key] !== null);
}

function splitAchievements(value: string): string[] {
  const text = cleanText(value);
  if (!text) return [];
  return text
    .split(/\r?\n|;|•/g)
    .map((part) => part.replace(/^\s*[-*–—]\s+/, '').trim())
    .filter((part) => part.length > 0);
}

function toAchievements(value: unknown): string[] {
  if (typeof value === 'string') return splitAchievements(value);
  if (typeof value === 'number' || typeof value === 'boolean') {
    const text = asText(value);
    return text ? [text] : [];
  }
  if (Array.isArray(value)) {
    const result: string[] = [];
    for (const item of value) {
      if (typeof item === 'string') {
        result.push(...splitAchievements(item));
      } else if (typeof item === 'number' || typeof item === 'boolean') {
        const text = asText(item);
        if (text) result.push(text);
      } else if (isRecord(item)) {
        const text = asText(pickValue(item, ['text', 'description', 'value']));
        if (text) result.push(...splitAchievements(text));
      }
    }
    return result;
  }
  if (isRecord(value)) {
    const text = asText(pickValue(value, ['text', 'description', 'value']));
    return text ? splitAchievements(text) : [];
  }
  return [];
}

function toExperienceItem(value: unknown, index: number, ctx: WarningContext): ExperienceItem {
  const record = isRecord(value) ? value : {};
  const title = typeof value === 'string' ? asText(value) : asText(pickValue(record, ['title', 'position']));
  const company = asText(pickValue(record, ['company', 'employer']));
  const location = asText(pickValue(record, ['location']));
  const startDate = asText(pickValue(record, ['startDate', 'start', 'from']));
  const endDate = asText(pickValue(record, ['endDate', 'end', 'to']));
  const achievementsSource = pickValue(record, ['achievements', 'highlights', 'bullets', 'description']);

  if (achievementsSource !== undefined && typeof achievementsSource !== 'string' && !Array.isArray(achievementsSource)) {
    addWarning(ctx, 'coerced', `experience[${index}].achievements`, 'Los logros no eran texto ni una lista; se intentó convertirlos.');
  }

  return {
    title,
    company,
    location,
    startDate,
    endDate,
    achievements: toAchievements(achievementsSource),
  };
}

function hasExperienceData(item: ExperienceItem): boolean {
  return Boolean(
    item.title ||
      item.company ||
      item.location ||
      item.startDate ||
      item.endDate ||
      item.achievements.length > 0,
  );
}

function toExperience(value: unknown, ctx: WarningContext): ExperienceItem[] {
  if (value === undefined || value === null) return [];
  if (Array.isArray(value)) {
    return value
      .map((item, index) => toExperienceItem(item, index, ctx))
      .filter((item) => hasExperienceData(item));
  }
  if (isRecord(value) || typeof value === 'string') {
    addWarning(ctx, 'coerced', 'experience', 'La experiencia no era una lista; se convirtió en una entrada.');
    const item = toExperienceItem(value, 0, ctx);
    return hasExperienceData(item) ? [item] : [];
  }
  addWarning(ctx, 'coerced', 'experience', 'La experiencia no era una lista válida; se ignoró.');
  return [];
}

function toEducationItem(value: unknown, index: number, ctx: WarningContext): EducationItem {
  const record = isRecord(value) ? value : {};
  const degree = asText(pickValue(record, ['degree', 'title', 'program']));
  const institution =
    typeof value === 'string'
      ? asText(value)
      : asText(pickValue(record, ['institution', 'school', 'university']));
  const location = asText(pickValue(record, ['location']));
  const startDate = asText(pickValue(record, ['startDate', 'start', 'from']));
  const endDate = asText(pickValue(record, ['endDate', 'end', 'to']));
  const year = asText(pickValue(record, ['year', 'graduationYear']));
  const details = asText(pickValue(record, ['details', 'description']));

  let resolvedStart = startDate;
  if (!startDate && !endDate && year) {
    resolvedStart = year;
    addWarning(ctx, 'coerced', `education[${index}].startDate`, 'Se usó «year» como fecha de inicio.');
  }

  return {
    degree,
    institution,
    location,
    startDate: resolvedStart,
    endDate,
    details,
  };
}

function hasEducationData(item: EducationItem): boolean {
  return Boolean(
    item.degree ||
      item.institution ||
      item.location ||
      item.startDate ||
      item.endDate ||
      item.details,
  );
}

function toEducation(value: unknown, ctx: WarningContext): EducationItem[] {
  if (value === undefined || value === null) return [];
  if (Array.isArray(value)) {
    return value
      .map((item, index) => toEducationItem(item, index, ctx))
      .filter((item) => hasEducationData(item));
  }
  if (isRecord(value) || typeof value === 'string') {
    addWarning(ctx, 'coerced', 'education', 'La educación no era una lista; se convirtió en una entrada.');
    const item = toEducationItem(value, 0, ctx);
    return hasEducationData(item) ? [item] : [];
  }
  addWarning(ctx, 'coerced', 'education', 'La educación no era una lista válida; se ignoró.');
  return [];
}

function splitSkills(value: string): string[] {
  return value
    .split(/[,;\n]+/g)
    .map((part) => cleanText(part))
    .filter((part) => part.length > 0);
}

function toSkills(value: unknown, ctx: WarningContext): string[] {
  if (value === undefined || value === null) return [];

  const candidates: string[] = [];
  if (typeof value === 'string') {
    addWarning(ctx, 'coerced', 'skills', 'Las aptitudes venían como texto; se convirtieron en una lista.');
    candidates.push(...splitSkills(value));
  } else if (Array.isArray(value)) {
    for (const item of value) {
      if (typeof item === 'string') {
        candidates.push(...splitSkills(item));
      } else if (typeof item === 'number' || typeof item === 'boolean') {
        const text = asText(item);
        if (text) candidates.push(text);
      } else if (isRecord(item)) {
        const text = asText(pickValue(item, ['name', 'skill', 'value']));
        if (text) candidates.push(text);
      }
    }
  } else if (isRecord(value)) {
    addWarning(ctx, 'coerced', 'skills', 'Las aptitudes no eran una lista; se intentó convertir el objeto.');
    const text = asText(pickValue(value, ['name', 'skills', 'items']));
    candidates.push(...splitSkills(text));
  } else {
    addWarning(ctx, 'coerced', 'skills', 'Las aptitudes no eran una lista válida; se ignoraron.');
    return [];
  }

  const result: string[] = [];
  const seen = new Set<string>();
  for (const candidate of candidates) {
    const text = cleanText(candidate);
    if (!text) continue;
    const key = text.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(text);
    if (result.length >= MAX_SKILLS) break;
  }
  return result;
}

function parseLanguageText(value: string): LanguageItem {
  const text = cleanText(value);
  const parenthesized = /^(.*?)\s*[([（]\s*([^)\]）]+?)\s*[)\]）]\s*$/.exec(text);
  if (parenthesized) {
    return { language: cleanText(parenthesized[1] ?? ''), level: cleanText(parenthesized[2] ?? '') };
  }
  const separated = /^(.*?)\s+[-–—:]\s+(.+)$/.exec(text);
  if (separated) {
    return { language: cleanText(separated[1] ?? ''), level: cleanText(separated[2] ?? '') };
  }
  return { language: text, level: '' };
}

function toLanguages(value: unknown, ctx: WarningContext): LanguageItem[] {
  if (value === undefined || value === null) return [];

  const candidates: LanguageItem[] = [];
  if (typeof value === 'string') {
    addWarning(ctx, 'coerced', 'languages', 'Los idiomas venían como texto; se convirtieron en una lista.');
    const parts = value.split(/[,;\n]+/g);
    for (const part of parts) {
      const parsed = parseLanguageText(part);
      if (parsed.language || parsed.level) candidates.push(parsed);
    }
  } else if (Array.isArray(value)) {
    for (const item of value) {
      if (typeof item === 'string') {
        const parsed = parseLanguageText(item);
        if (parsed.language || parsed.level) candidates.push(parsed);
      } else if (isRecord(item)) {
        const language = asText(pickValue(item, ['language', 'name']));
        const level = asText(pickValue(item, ['level', 'proficiency']));
        if (language || level) candidates.push({ language, level });
      }
    }
  } else if (isRecord(value)) {
    addWarning(ctx, 'coerced', 'languages', 'Los idiomas no eran una lista; se convirtieron en una entrada.');
    const language = asText(pickValue(value, ['language', 'name']));
    const level = asText(pickValue(value, ['level', 'proficiency']));
    if (language || level) candidates.push({ language, level });
  } else {
    addWarning(ctx, 'coerced', 'languages', 'Los idiomas no eran una lista válida; se ignoraron.');
    return [];
  }

  return candidates.filter((item) => item.language.length > 0 || item.level.length > 0);
}

function toCertification(value: unknown): CertificationItem {
  if (typeof value === 'string') {
    return { name: cleanText(value), issuer: '', date: '', url: '' };
  }
  if (!isRecord(value)) {
    return { name: '', issuer: '', date: '', url: '' };
  }
  return {
    name: asText(pickValue(value, ['name', 'title'])),
    issuer: asText(pickValue(value, ['issuer'])),
    date: asText(pickValue(value, ['date'])),
    url: asText(pickValue(value, ['url'])),
  };
}

function hasCertificationData(item: CertificationItem): boolean {
  return Boolean(item.name || item.issuer || item.date || item.url);
}

function toCertifications(value: unknown, ctx: WarningContext): CertificationItem[] {
  if (value === undefined || value === null) return [];

  if (typeof value === 'string') {
    addWarning(ctx, 'coerced', 'certifications', 'Las certificaciones venían como texto; se convirtieron en una lista.');
    return value
      .split(/\r?\n|;/g)
      .map((part) => toCertification(part))
      .filter((item) => hasCertificationData(item));
  }
  if (Array.isArray(value)) {
    return value.map((item) => toCertification(item)).filter((item) => hasCertificationData(item));
  }
  if (isRecord(value)) {
    addWarning(ctx, 'coerced', 'certifications', 'Las certificaciones no eran una lista; se convirtieron en una entrada.');
    const item = toCertification(value);
    return hasCertificationData(item) ? [item] : [];
  }
  addWarning(ctx, 'coerced', 'certifications', 'Las certificaciones no eran una lista válida; se ignoraron.');
  return [];
}

function toTechnologies(value: unknown): string[] {
  if (value === undefined || value === null) return [];

  const candidates: string[] = [];
  if (typeof value === 'string') {
    candidates.push(...value.split(/[,;\n]+/g));
  } else if (Array.isArray(value)) {
    for (const item of value) {
      if (typeof item === 'string' || typeof item === 'number') {
        candidates.push(asText(item));
      } else if (isRecord(item)) {
        candidates.push(asText(pickValue(item, ['name', 'value'])));
      }
    }
  } else {
    candidates.push(asText(value));
  }

  const result: string[] = [];
  const seen = new Set<string>();
  for (const candidate of candidates) {
    const text = cleanText(candidate);
    if (!text) continue;
    const key = text.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(text);
  }
  return result;
}

function toProject(value: unknown): ProjectItem {
  if (typeof value === 'string') {
    return { name: cleanText(value), description: '', url: '', technologies: [] };
  }
  if (!isRecord(value)) {
    return { name: '', description: '', url: '', technologies: [] };
  }
  return {
    name: asText(pickValue(value, ['name', 'title'])),
    description: asText(pickValue(value, ['description'])),
    url: asText(pickValue(value, ['url', 'link'])),
    technologies: toTechnologies(pickValue(value, ['technologies', 'tech'])),
  };
}

function hasProjectData(item: ProjectItem): boolean {
  return Boolean(item.name || item.description || item.url || item.technologies.length > 0);
}

function toProjects(value: unknown, ctx: WarningContext): ProjectItem[] {
  if (value === undefined || value === null) return [];

  if (Array.isArray(value)) {
    return value.map((item) => toProject(item)).filter((item) => hasProjectData(item));
  }
  if (isRecord(value) || typeof value === 'string') {
    addWarning(ctx, 'coerced', 'projects', 'Los proyectos no eran una lista; se convirtieron en una entrada.');
    const item = toProject(value);
    return hasProjectData(item) ? [item] : [];
  }
  addWarning(ctx, 'coerced', 'projects', 'Los proyectos no eran una lista válida; se ignoraron.');
  return [];
}

function normalizePersonalInfo(
  raw: Record<string, unknown>,
  ctx: WarningContext,
): PersonalInfo | null {
  let source: Record<string, unknown> | null = null;
  let aliasFound = false;

  for (const key of PERSONAL_ALIAS_KEYS) {
    const value = raw[key];
    if (value === undefined || value === null) continue;
    aliasFound = true;
    if (isRecord(value)) {
      source = value;
    } else {
      addWarning(ctx, 'coerced', key, 'Los datos personales no eran un objeto; se completaron vacíos.');
    }
    break;
  }

  if (!source && !aliasFound && !rootHasPersonal(raw)) return null;

  const record = source ?? {};
  const info: PersonalInfo = {
    fullName:
      firstRootText(raw, ['fullName', 'name']) || asText(pickValue(record, ['fullName', 'name'])),
    jobTitle:
      firstRootText(raw, ['jobTitle', 'title', 'role', 'headline']) ||
      asText(pickValue(record, ['jobTitle', 'title', 'role', 'headline'])),
    phone: firstRootText(raw, ['phone']) || asText(pickValue(record, ['phone'])),
    email: firstRootText(raw, ['email']) || asText(pickValue(record, ['email'])),
    location: firstRootText(raw, ['location']) || asText(pickValue(record, ['location'])),
    linkedin: firstRootText(raw, ['linkedin']) || asText(pickValue(record, ['linkedin'])),
    website: firstRootText(raw, ['website']) || asText(pickValue(record, ['website'])),
  };

  if (Object.values(info).every((value) => value === '')) {
    addWarning(ctx, 'coerced', 'personalInfo', 'El bloque personalInfo está vacío; se completó con campos vacíos.');
  }

  return info;
}

function normalizeProfile(raw: Record<string, unknown>, ctx: WarningContext): string {
  const value = pickValue(raw, ['profile', 'summary', 'about']);
  if (value === undefined) return '';
  if (typeof value === 'string') return cleanText(value);
  if (Array.isArray(value)) {
    addWarning(ctx, 'coerced', 'profile', 'El perfil venía como lista; se unió en un texto.');
    return value
      .map((item) => asText(item))
      .filter((item) => item.length > 0)
      .join('\n');
  }
  if (typeof value === 'number' || typeof value === 'boolean') {
    addWarning(ctx, 'coerced', 'profile', 'El perfil venía como número o booleano; se convirtió a texto.');
    return asText(value);
  }
  if (isRecord(value)) {
    addWarning(ctx, 'coerced', 'profile', 'El perfil no era texto; se intentó extraer su descripción.');
    return asText(pickValue(value, ['text', 'description', 'summary']));
  }
  addWarning(ctx, 'coerced', 'profile', 'El perfil no era un texto válido; se ignoró.');
  return '';
}

function toSectionOrder(value: unknown, ctx: WarningContext): SectionId[] {
  const order: SectionId[] = [];
  if (Array.isArray(value)) {
    let skipped = false;
    for (const item of value) {
      if (isSectionId(item)) {
        if (!order.includes(item)) order.push(item);
      } else {
        skipped = true;
      }
    }
    if (skipped) {
      addWarning(ctx, 'coerced', 'sectionOrder', 'Se ignoraron secciones inválidas en sectionOrder.');
    }
  } else if (value !== undefined && value !== null) {
    addWarning(ctx, 'coerced', 'sectionOrder', 'sectionOrder no era una lista; se usó el orden canónico.');
  }

  for (const id of SECTION_IDS) {
    if (!order.includes(id)) order.push(id);
  }
  return order;
}

function toHiddenSections(value: unknown, ctx: WarningContext): SectionId[] {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) {
    addWarning(ctx, 'coerced', 'hiddenSections', 'hiddenSections no era una lista; se ignoró.');
    return [];
  }

  const hidden: SectionId[] = [];
  let skipped = false;
  for (const item of value) {
    if (isSectionId(item)) {
      if (!hidden.includes(item)) hidden.push(item);
    } else {
      skipped = true;
    }
  }
  if (skipped) {
    addWarning(ctx, 'coerced', 'hiddenSections', 'Se ignoraron secciones ocultas inválidas.');
  }
  return hidden;
}

function toDesign(value: unknown, ctx: WarningContext): DesignSettings {
  if (value === undefined || value === null) {
    addWarning(ctx, 'default', 'design', 'Se usó el diseño por defecto.');
    return { ...DEFAULT_DESIGN };
  }
  if (!isRecord(value)) {
    addWarning(ctx, 'coerced', 'design', 'El diseño no era un objeto; se usó el diseño por defecto.');
    return { ...DEFAULT_DESIGN };
  }

  const design: DesignSettings = { ...DEFAULT_DESIGN };

  if (value.template !== undefined) {
    if (isTemplateId(value.template)) {
      design.template = value.template;
    } else {
      addWarning(ctx, 'coerced', 'design.template', 'Plantilla inválida; se usó «professional».');
    }
  }

  if (value.accent !== undefined) {
    const accent = typeof value.accent === 'string' ? value.accent.trim() : '';
    if (ACCENT_PATTERN.test(accent)) {
      design.accent = accent;
    } else {
      addWarning(ctx, 'coerced', 'design.accent', 'Color de acento inválido; se usó el color por defecto.');
    }
  }

  if (value.density !== undefined) {
    if (isDensity(value.density)) {
      design.density = value.density;
    } else {
      addWarning(ctx, 'coerced', 'design.density', 'Densidad inválida; se usó «normal».');
    }
  }

  if (value.fontScale !== undefined && value.fontScale !== null) {
    const parsed =
      typeof value.fontScale === 'number'
        ? value.fontScale
        : typeof value.fontScale === 'string' && value.fontScale.trim() !== ''
          ? Number(value.fontScale)
          : Number.NaN;

    if (Number.isFinite(parsed)) {
      const clamped = Math.min(MAX_FONT_SCALE, Math.max(MIN_FONT_SCALE, parsed));
      design.fontScale = clamped;
      if (clamped !== parsed) {
        addWarning(ctx, 'coerced', 'design.fontScale', 'La escala tipográfica se ajustó al rango 0.85–1.2.');
      }
    } else {
      addWarning(ctx, 'coerced', 'design.fontScale', 'La escala tipográfica era inválida; se usó 1.');
    }
  }

  return design;
}

/** Limpia BOM, fences de Markdown y texto que una IA pueda agregar alrededor del JSON. */
export function stripJsonFences(text: string): string {
  const withoutBom = text.replace(/^\uFEFF/, '').trim();
  if (!withoutBom) return '';

  const fenced = /```(?:json)?\s*([\s\S]*?)```/i.exec(withoutBom);
  let candidate = fenced?.[1]?.trim() ?? withoutBom;

  const start = candidate.search(/[[{]/);
  if (start >= 0) {
    const end = Math.max(candidate.lastIndexOf('}'), candidate.lastIndexOf(']'));
    candidate = end > start ? candidate.slice(start, end + 1) : candidate.slice(start);
  }

  return candidate.trim();
}

function locateJsonError(message: string, source: string): { line: number; column: number } {
  const lineColumn = /line\s+(\d+)\s+column\s+(\d+)/i.exec(message);
  if (lineColumn) {
    return { line: Number(lineColumn[1]), column: Number(lineColumn[2]) };
  }

  const positionMatch = /position\s+(\d+)/i.exec(message);
  if (positionMatch) {
    const position = Math.min(Math.max(Number(positionMatch[1]), 0), source.length);
    const before = source.slice(0, position);
    const lines = before.split('\n');
    return { line: lines.length, column: (lines[lines.length - 1] ?? '').length + 1 };
  }

  return { line: 1, column: 1 };
}

/** Crea un CV vacío con todas las secciones y sin referencias compartidas. */
export function createEmptyCv(locale: Locale = 'es'): CvData {
  return {
    schemaVersion: 2,
    cvLanguage: locale,
    personalInfo: {
      fullName: '',
      jobTitle: '',
      phone: '',
      email: '',
      location: '',
      linkedin: '',
      website: '',
    },
    profile: '',
    experience: [],
    education: [],
    skills: [],
    languages: [],
    certifications: [],
    projects: [],
    sectionOrder: [...SECTION_IDS],
    hiddenSections: [],
    design: { ...DEFAULT_DESIGN },
    extra: {},
  };
}

export interface NormalizeOptions {
  /** Al restaurar una sesión, respeta que el usuario haya ocultado una sección con datos. */
  keepHiddenWithData?: boolean;
}

/** Normaliza cualquier entrada a CvData. Nunca lanza excepciones. */
export function normalizeCv(raw: unknown, options: NormalizeOptions = {}): ParseResult {
  const warnings: CvIssue[] = [];
  const ctx: WarningContext = { warnings };

  if (!isRecord(raw)) {
    return {
      ok: false,
      data: null,
      errors: [{ path: '', message: 'La raíz del JSON debe ser un objeto.' }],
      warnings,
    };
  }

  const personalInfo = normalizePersonalInfo(raw, ctx);
  if (!personalInfo) {
    return {
      ok: false,
      data: null,
      errors: [{ path: 'personalInfo', message: 'Falta el bloque personalInfo.' }],
      warnings,
    };
  }

  let cvLanguage: Locale = 'es';
  if (raw.cvLanguage !== undefined && raw.cvLanguage !== null) {
    if (isLocale(raw.cvLanguage)) {
      cvLanguage = raw.cvLanguage;
    } else {
      addWarning(ctx, 'coerced', 'cvLanguage', 'Idioma inválido; se usó «es».');
    }
  }

  if (raw.schemaVersion !== undefined && raw.schemaVersion !== 2) {
    addWarning(ctx, 'coerced', 'schemaVersion', 'schemaVersion se normalizó a 2.');
  }

  const profile = normalizeProfile(raw, ctx);
  const experience = toExperience(pickValue(raw, ['experience', 'work', 'workExperience', 'jobs']), ctx);
  const education = toEducation(pickValue(raw, ['education', 'studies']), ctx);
  const skills = toSkills(pickValue(raw, ['skills']), ctx);
  const languages = toLanguages(pickValue(raw, ['languages']), ctx);
  const certifications = toCertifications(pickValue(raw, ['certifications']), ctx);
  const projects = toProjects(pickValue(raw, ['projects', 'portfolio']), ctx);
  const sectionOrder = toSectionOrder(raw.sectionOrder, ctx);
  const hidden = toHiddenSections(raw.hiddenSections, ctx);
  const design = toDesign(raw.design, ctx);

  const extra: Record<string, unknown> = {};
  if (isRecord(raw.extra)) {
    for (const [key, value] of Object.entries(raw.extra)) {
      if (value !== undefined && !UNSAFE_OBJECT_KEYS.has(key)) extra[key] = value;
    }
  }
  for (const [key, value] of Object.entries(raw)) {
    if (KNOWN_ROOT_KEYS.has(key) || value === undefined || UNSAFE_OBJECT_KEYS.has(key)) continue;
    extra[key] = value;
    addWarning(ctx, 'unknown', key, `Campo desconocido «${key}»; se conservó en extra.`);
  }

  const data: CvData = {
    schemaVersion: 2,
    cvLanguage,
    personalInfo,
    profile,
    experience,
    education,
    skills,
    languages,
    certifications,
    projects,
    sectionOrder,
    hiddenSections: [],
    design,
    extra,
  };

  const hiddenSections: SectionId[] = [];
  for (const id of hidden) {
    if (hasSectionData(data, id) && !options.keepHiddenWithData) {
      addWarning(
        ctx,
        'coerced',
        'hiddenSections',
        `Se activó «${SECTION_LABELS[id]}» porque contiene datos.`,
      );
    } else {
      hiddenSections.push(id);
    }
  }
  data.hiddenSections = hiddenSections;

  return { ok: true, data, errors: [], warnings };
}

/** Parsea texto JSON (tolerante a fences y prosa) y lo normaliza. */
export function parseCvJson(text: string): ParseResult {
  if (text.length > MAX_JSON_LENGTH) {
    return {
      ok: false,
      data: null,
      errors: [{ path: '', message: 'El JSON es demasiado grande (máximo 2 MB).' }],
      warnings: [],
    };
  }

  const cleaned = stripJsonFences(text);
  if (!cleaned) {
    return {
      ok: false,
      data: null,
      errors: [{ path: '', message: 'El JSON está vacío.' }],
      warnings: [],
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch (error) {
    const nativeMessage = error instanceof Error ? error.message : 'Error de sintaxis.';
    const { line, column } = locateJsonError(nativeMessage, cleaned);
    return {
      ok: false,
      data: null,
      errors: [{ path: '', message: `JSON inválido: ${nativeMessage}`, line, column }],
      warnings: [],
    };
  }

  return normalizeCv(parsed);
}

/** Sanitiza una URL: solo http, https y mailto. */
export function sanitizeUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return '';

  const compact = trimmed.replace(/[\u0000-\u0020\u007F]+/g, '');
  if (!compact) return '';

  if (/^(?:javascript|data|vbscript|file):/i.test(compact)) return '';
  if (compact.startsWith('//')) return `https:${compact}`;

  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(compact);
  if (scheme) {
    const name = scheme[1].toLowerCase();
    return name === 'http' || name === 'https' || name === 'mailto' ? compact : '';
  }

  return `https://${compact}`;
}

/** Indica si una sección tiene contenido renderizable. */
export function hasSectionData(data: CvData, section: SectionId): boolean {
  switch (section) {
    case 'profile':
      return data.profile.trim().length > 0;
    case 'experience':
      return data.experience.some((item) => hasExperienceData(item));
    case 'education':
      return data.education.some((item) => hasEducationData(item));
    case 'skills':
      return data.skills.length > 0;
    case 'languages':
      return data.languages.some((item) => item.language.length > 0 || item.level.length > 0);
    case 'certifications':
      return data.certifications.some((item) => hasCertificationData(item));
    case 'projects':
      return data.projects.some((item) => hasProjectData(item));
  }
}

/** Secciones visibles: en el orden elegido, sin ocultas y con datos. */
export function visibleSections(data: CvData): SectionId[] {
  return data.sectionOrder.filter(
    (id) => !data.hiddenSections.includes(id) && hasSectionData(data, id),
  );
}

/** Cantidad de entradas del CV (experiencia, educación, idiomas, certificaciones y proyectos). */
export function countEntries(data: CvData): number {
  return (
    data.experience.length +
    data.education.length +
    data.languages.length +
    data.certifications.length +
    data.projects.length
  );
}

/** Convierte un nombre en un nombre de archivo seguro. */
export function slugifyFileName(name: string): string {
  const slug = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'cv';
}

/** Objeto canónico para exportar: mezcla extra en la raíz sin pisar campos conocidos. */
export function toExportObject(data: CvData): Record<string, unknown> {
  const result: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(data.extra)) {
    if (value !== undefined && !UNSAFE_OBJECT_KEYS.has(key)) result[key] = value;
  }

  result.schemaVersion = 2;
  result.cvLanguage = data.cvLanguage;
  result.personalInfo = { ...data.personalInfo };
  result.profile = data.profile;
  result.experience = data.experience.map((item) => ({ ...item, achievements: [...item.achievements] }));
  result.education = data.education.map((item) => ({ ...item }));
  result.skills = [...data.skills];
  result.languages = data.languages.map((item) => ({ ...item }));
  result.certifications = data.certifications.map((item) => ({ ...item }));
  result.projects = data.projects.map((item) => ({ ...item, technologies: [...item.technologies] }));
  result.sectionOrder = [...data.sectionOrder];
  result.hiddenSections = [...data.hiddenSections];
  result.design = { ...data.design };

  return result;
}

/** Serializa el CV al formato canónico. */
export function serializeCv(data: CvData, pretty = true): string {
  return JSON.stringify(toExportObject(data), null, pretty ? 2 : undefined);
}
