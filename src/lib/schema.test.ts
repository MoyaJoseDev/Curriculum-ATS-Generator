import { describe, expect, it } from 'vitest';
import {
  DEFAULT_DESIGN,
  SECTION_IDS,
  countEntries,
  createEmptyCv,
  normalizeCv,
  parseCvJson,
  sanitizeUrl,
  slugifyFileName,
  stripJsonFences,
  toExportObject,
  visibleSections,
} from './schema';

function requireData(result: { data: ReturnType<typeof createEmptyCv> | null }) {
  if (!result.data) throw new Error('Se esperaba data, pero fue null.');
  return result.data;
}

describe('stripJsonFences', () => {
  it('quita fences ```json y espacios externos', () => {
    const text = '```json\n{\n  "personalInfo": { "fullName": "Ana" }\n}\n```';
    expect(stripJsonFences(text)).toBe('{\n  "personalInfo": { "fullName": "Ana" }\n}');
  });

  it('quita fences sin lenguaje', () => {
    expect(stripJsonFences('```\n{"a":1}\n```')).toBe('{"a":1}');
  });
});

describe('parseCvJson', () => {
  it('parsea JSON envuelto en fences', () => {
    const result = parseCvJson('```json\n{"personalInfo":{"fullName":"Ana"}}\n```');
    expect(result.ok).toBe(true);
    expect(requireData(result).personalInfo.fullName).toBe('Ana');
  });

  it('ignora texto antes y después del objeto', () => {
    const text = 'Aquí está tu CV:\n{"personalInfo":{"fullName":"Luis"}}\nEso es todo.';
    const result = parseCvJson(text);
    expect(result.ok).toBe(true);
    expect(requireData(result).personalInfo.fullName).toBe('Luis');
  });

  it('informa line y column ante un error de sintaxis', () => {
    const result = parseCvJson('{\n  "personalInfo": {,\n}');
    expect(result.ok).toBe(false);
    expect(result.data).toBeNull();
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0]?.message).toContain('JSON inválido');
    expect(result.errors[0]?.line).toBeGreaterThan(0);
    expect(result.errors[0]?.column).toBeGreaterThan(0);
  });

  it('devuelve un error claro para JSON vacío', () => {
    const result = parseCvJson('   ');
    expect(result.ok).toBe(false);
    expect(result.errors[0]?.message).toContain('vacío');
  });
});

describe('normalizeCv', () => {
  it('acepta alias basics/name/title', () => {
    const result = normalizeCv({
      basics: { name: 'Ana Gómez', title: 'Frontend Developer' },
    });
    expect(result.ok).toBe(true);
    const data = requireData(result);
    expect(data.personalInfo.fullName).toBe('Ana Gómez');
    expect(data.personalInfo.jobTitle).toBe('Frontend Developer');
  });

  it('fusiona campos de contacto de la raíz con personalInfo', () => {
    const result = normalizeCv({
      personalInfo: { fullName: 'Ana' },
      email: 'ana@example.com',
      website: 'https://ana.dev',
    });
    const data = requireData(result);
    expect(data.personalInfo.fullName).toBe('Ana');
    expect(data.personalInfo.email).toBe('ana@example.com');
    expect(data.personalInfo.website).toBe('https://ana.dev');
  });

  it('convierte skills en texto a un array deduplicado', () => {
    const result = normalizeCv({
      personalInfo: { fullName: 'Ana' },
      skills: 'React, TypeScript; Node.js\nVite, react',
    });
    const data = requireData(result);
    expect(data.skills).toEqual(['React', 'TypeScript', 'Node.js', 'Vite']);
  });

  it('separa achievements en texto por saltos, bullets y punto y coma', () => {
    const result = normalizeCv({
      personalInfo: { fullName: 'Ana' },
      experience: [
        {
          title: 'Dev',
          company: 'ACME',
          achievements: 'A\n• B\n- C; D',
        },
      ],
    });
    const data = requireData(result);
    expect(data.experience[0]?.achievements).toEqual(['A', 'B', 'C', 'D']);
  });

  it('convierte "Inglés (C1)" en un objeto de idioma', () => {
    const result = normalizeCv({
      personalInfo: { fullName: 'Ana' },
      languages: 'Inglés (C1)',
    });
    const data = requireData(result);
    expect(data.languages).toEqual([{ language: 'Inglés', level: 'C1' }]);
  });

  it('convierte certifications string[] en objetos', () => {
    const result = normalizeCv({
      personalInfo: { fullName: 'Ana' },
      certifications: ['AWS Solutions Architect', 'Scrum Master'],
    });
    const data = requireData(result);
    expect(data.certifications).toEqual([
      { name: 'AWS Solutions Architect', issuer: '', date: '', url: '' },
      { name: 'Scrum Master', issuer: '', date: '', url: '' },
    ]);
  });

  it('usa year de educación como startDate', () => {
    const result = normalizeCv({
      personalInfo: { fullName: 'Ana' },
      education: [{ institution: 'UTN', degree: 'Ingeniería', year: '2015' }],
    });
    const data = requireData(result);
    expect(data.education[0]?.startDate).toBe('2015');
    expect(data.education[0]?.endDate).toBe('');
    expect(result.warnings.some((warning) => warning.path === 'education[0].startDate')).toBe(true);
  });

  it('activa una sección oculta si contiene datos y avisa', () => {
    const result = normalizeCv({
      personalInfo: { fullName: 'Ana' },
      experience: [{ title: 'Dev', company: 'ACME' }],
      hiddenSections: ['experience', 'education'],
    });
    const data = requireData(result);
    expect(data.hiddenSections).toEqual(['education']);
    const warning = result.warnings.find(
      (item) => item.path === 'hiddenSections' && item.kind === 'coerced',
    );
    expect(warning).toBeDefined();
    expect(warning?.message).toContain('Se activó');
    expect(warning?.message).toContain('Experiencia');
  });

  it('preserva campos desconocidos en extra y en el export', () => {
    const result = normalizeCv({
      personalInfo: { fullName: 'Ana' },
      profile: 'Perfil real',
      atsScore: 98,
      customTheme: { mode: 'dark' },
    });
    const data = requireData(result);
    expect(data.extra.atsScore).toBe(98);
    expect(data.extra.customTheme).toEqual({ mode: 'dark' });
    expect(result.warnings.some((item) => item.kind === 'unknown' && item.path === 'atsScore')).toBe(
      true,
    );

    const exported = toExportObject(data);
    expect(exported.atsScore).toBe(98);
    expect(Object.hasOwn(exported, 'extra')).toBe(false);

    data.extra.profile = 'Perfil falso';
    expect(toExportObject(data).profile).toBe('Perfil real');
  });

  it('conserva los datos en un round-trip normalizeCv(toExportObject(data))', () => {
    const original = createEmptyCv();
    original.cvLanguage = 'es';
    original.personalInfo = {
      fullName: 'Ana Gómez',
      jobTitle: 'Frontend Developer',
      phone: '+54 9 11 5555 5555',
      email: 'ana@example.com',
      location: 'Córdoba, Argentina',
      linkedin: 'https://linkedin.com/in/ana',
      website: 'https://ana.dev',
    };
    original.profile = 'Desarrolladora frontend con foco en accesibilidad.';
    original.experience = [
      {
        title: 'Frontend Developer',
        company: 'ACME',
        location: 'Remoto',
        startDate: '2020',
        endDate: '2024',
        achievements: ['Mejoré el rendimiento', 'Lideré migraciones'],
      },
    ];
    original.education = [
      {
        degree: 'Ingeniería en Sistemas',
        institution: 'UTN',
        location: 'Córdoba',
        startDate: '2015',
        endDate: '2020',
        details: '',
      },
    ];
    original.skills = ['TypeScript', 'React'];
    original.languages = [{ language: 'Inglés', level: 'C1' }];
    original.certifications = [
      { name: 'AWS Cloud Practitioner', issuer: 'Amazon', date: '2023', url: 'https://aws.amazon.com' },
    ];
    original.projects = [
      {
        name: 'CV Generator',
        description: 'Generador ATS local',
        url: 'https://cv.dev',
        technologies: ['React', 'Vite'],
      },
    ];
    original.sectionOrder = [...SECTION_IDS];

    const result = normalizeCv(toExportObject(original));
    expect(result.ok).toBe(true);
    expect(result.data).toEqual(original);
  });

  it('usa defaults de diseño y clampa fontScale', () => {
    const result = normalizeCv({
      personalInfo: { fullName: 'Ana' },
      design: { template: 'neon', accent: 'red', density: 'wide', fontScale: 5 },
    });
    const data = requireData(result);
    expect(data.design).toEqual({ ...DEFAULT_DESIGN, fontScale: 1.2 });

    const low = normalizeCv({
      personalInfo: { fullName: 'Ana' },
      design: { fontScale: 0.1 },
    });
    expect(requireData(low).design.fontScale).toBe(0.85);
  });

  it('devuelve error fatal si la raíz es un array', () => {
    const result = normalizeCv([]);
    expect(result.ok).toBe(false);
    expect(result.data).toBeNull();
    expect(result.errors[0]?.message).toContain('objeto');
  });

  it('devuelve error fatal si falta personalInfo', () => {
    const result = normalizeCv({ experience: [] });
    expect(result.ok).toBe(false);
    expect(result.data).toBeNull();
    expect(result.errors[0]?.path).toBe('personalInfo');
  });
});

describe('sanitizeUrl', () => {
  it('bloquea esquemas peligrosos y prefija https', () => {
    expect(sanitizeUrl('javascript:alert(1)')).toBe('');
    expect(sanitizeUrl('java\nscript:alert(1)')).toBe('');
    expect(sanitizeUrl('data:text/html;base64,PHNjcmlwdD4=')).toBe('');
    expect(sanitizeUrl('vbscript:msgbox(1)')).toBe('');
    expect(sanitizeUrl('file:///C:/secreto.txt')).toBe('');
    expect(sanitizeUrl('ftp://example.com')).toBe('');
  });

  it('acepta http/https/mailto y prefija https cuando falta esquema', () => {
    expect(sanitizeUrl('linkedin.com/in/ana')).toBe('https://linkedin.com/in/ana');
    expect(sanitizeUrl('https://ana.dev')).toBe('https://ana.dev');
    expect(sanitizeUrl('http://example.com')).toBe('http://example.com');
    expect(sanitizeUrl('mailto:ana@example.com')).toBe('mailto:ana@example.com');
    expect(sanitizeUrl('   ')).toBe('');
  });
});

describe('createEmptyCv y helpers', () => {
  it('crea todas las secciones sin compartir referencias entre llamadas', () => {
    const a = createEmptyCv();
    const b = createEmptyCv();

    expect(a.schemaVersion).toBe(2);
    expect(a.cvLanguage).toBe('es');
    expect(a.sectionOrder).toEqual(SECTION_IDS);
    expect(a.hiddenSections).toEqual([]);
    expect(a.design).toEqual(DEFAULT_DESIGN);
    expect(a.experience).toEqual([]);
    expect(a.education).toEqual([]);
    expect(a.skills).toEqual([]);
    expect(a.languages).toEqual([]);
    expect(a.certifications).toEqual([]);
    expect(a.projects).toEqual([]);

    expect(a.sectionOrder).not.toBe(b.sectionOrder);
    expect(a.design).not.toBe(b.design);
    expect(a.personalInfo).not.toBe(b.personalInfo);
    expect(a.extra).not.toBe(b.extra);

    a.personalInfo.fullName = 'Ana';
    a.design.accent = '#000000';
    a.skills.push('TypeScript');
    a.extra.foo = true;

    expect(b.personalInfo.fullName).toBe('');
    expect(b.design.accent).toBe(DEFAULT_DESIGN.accent);
    expect(b.skills).toEqual([]);
    expect(b.extra).toEqual({});
  });

  it('cuenta entradas, calcula visibles y genera slug de archivo', () => {
    const data = createEmptyCv();
    data.profile = 'Perfil';
    data.experience = [
      { title: 'Dev', company: 'ACME', location: '', startDate: '2020', endDate: '', achievements: [] },
    ];
    data.skills = ['TypeScript'];
    data.hiddenSections = ['education'];

    expect(countEntries(data)).toBe(1);
    expect(visibleSections(data)).toEqual(['profile', 'experience', 'skills']);
    expect(slugifyFileName('Ana Pérez — CV 2026')).toBe('ana-perez-cv-2026');
    expect(slugifyFileName('   ')).toBe('cv');
  });

  it('acepta locale al crear un CV vacío', () => {
    expect(createEmptyCv('en').cvLanguage).toBe('en');
    expect(createEmptyCv('pt').cvLanguage).toBe('pt');
  });

  it('ignora claves peligrosas al preservar extras', () => {
    const raw = JSON.parse(
      '{"personalInfo":{"fullName":"Ana"},"__proto__":{"polluted":true},"constructor":{"x":1},"hobbies":["climbing"]}',
    ) as unknown;
    const data = requireData(normalizeCv(raw));
    expect(Object.hasOwn(data.extra, '__proto__')).toBe(false);
    expect(Object.hasOwn(data.extra, 'constructor')).toBe(false);
    expect(data.extra.hobbies).toEqual(['climbing']);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });

  it('respeta secciones ocultas con datos al restaurar una sesión', () => {
    const data = createEmptyCv();
    data.profile = 'Perfil con contenido';
    const raw = toExportObject(data);
    raw.hiddenSections = ['profile'];

    const imported = normalizeCv(raw);
    expect(requireData(imported).hiddenSections).toEqual([]);
    expect(imported.warnings.some((warning) => warning.kind === 'coerced')).toBe(true);

    const restored = normalizeCv(raw, { keepHiddenWithData: true });
    expect(requireData(restored).hiddenSections).toEqual(['profile']);
  });
});
