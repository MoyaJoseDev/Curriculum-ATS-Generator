import type { Locale } from '@/types';

const EXAMPLE = `{
  "schemaVersion": 2,
  "cvLanguage": "es",
  "personalInfo": {
    "fullName": "Ana Pérez",
    "jobTitle": "Backend Engineer",
    "phone": "+34 600 000 000",
    "email": "ana@example.com",
    "location": "Madrid, España",
    "linkedin": "https://linkedin.com/in/anaperez",
    "website": "https://anaperez.dev"
  },
  "profile": "Backend Engineer con 5 años de experiencia...",
  "experience": [
    {
      "title": "Backend Engineer",
      "company": "Acme",
      "location": "Madrid",
      "startDate": "2022-03",
      "endDate": "Presente",
      "achievements": ["Reduje la latencia de la API un 40 %...", "Lideré..."]
    }
  ],
  "education": [
    {
      "degree": "Ingeniería Informática",
      "institution": "Universidad Complutense de Madrid",
      "location": "Madrid",
      "startDate": "2018",
      "endDate": "2022",
      "details": ""
    }
  ],
  "skills": ["Python", "PostgreSQL", "Docker"],
  "languages": [{ "language": "Español", "level": "Nativo" }],
  "certifications": [{ "name": "AWS Solutions Architect", "issuer": "AWS", "date": "2024", "url": "" }],
  "projects": [{ "name": "API de ejemplo", "description": "Descripción breve", "url": "", "technologies": ["TypeScript"] }],
  "sectionOrder": ["profile", "experience", "education", "skills", "languages", "certifications", "projects"],
  "hiddenSections": [],
  "design": { "template": "professional", "accent": "#2F6F62", "density": "normal", "fontScale": 1 }
}`;

const RULES: Record<Locale, string> = {
  es: `Reglas:
- Respondé ÚNICAMENTE con el objeto JSON, sin explicaciones, sin markdown y sin bloques de código.
- Mantené exactamente las claves del ejemplo. No inventes claves nuevas.
- Podés dejar vacíos los campos que no apliquen; no borres las claves.
- "achievements", "skills" y "technologies" son arrays de strings.
- Las fechas son texto libre ("Marzo 2022", "2022-03", "Presente").
- No incluyas datos personales inventados que no se te hayan dado: usá marcadores vacíos.
- El resultado debe ser JSON válido (comillas dobles, sin comas finales, sin comentarios).`,
  en: `Rules:
- Reply with the JSON object ONLY, no explanations, no markdown, no code fences.
- Keep exactly the example keys. Do not invent new keys.
- You may leave fields empty when they do not apply; do not remove keys.
- "achievements", "skills" and "technologies" are arrays of strings.
- Dates are free text ("March 2022", "2022-03", "Present").
- Do not invent personal data that was not provided: use empty placeholders.
- The result must be valid JSON (double quotes, no trailing commas, no comments).`,
  pt: `Regras:
- Responda APENAS com o objeto JSON, sem explicações, sem markdown e sem blocos de código.
- Mantenha exatamente as chaves do exemplo. Não invente chaves novas.
- Você pode deixar vazios os campos que não se aplicam; não remova as chaves.
- "achievements", "skills" e "technologies" são arrays de strings.
- As datas são texto livre ("Março 2022", "2022-03", "Presente").
- Não invente dados pessoais que não foram fornecidos: use marcadores vazios.
- O resultado deve ser JSON válido (aspas duplas, sem vírgulas finais, sem comentários).`,
};

const INTRO: Record<Locale, string> = {
  es: 'Completá este currículum con mis datos. Devolvé solo el JSON final, listo para pegar en el generador ATS.',
  en: 'Fill in this resume with my data. Return only the final JSON, ready to paste into the ATS generator.',
  pt: 'Preencha este currículo com os meus dados. Devolva apenas o JSON final, pronto para colar no gerador ATS.',
};

function publicSchemaUrl(): string | null {
  if (typeof window === 'undefined' || !/^https?:$/.test(window.location.protocol)) return null;
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') return null;
  return new URL(`${import.meta.env.BASE_URL}cv.schema.json`, window.location.origin).href;
}

export function buildAiPrompt(locale: Locale): string {
  const schemaUrl = publicSchemaUrl();
  const schemaSection = schemaUrl
    ? `Schema completo (si tu asistente puede abrirlo): ${schemaUrl}`
    : 'Usá el ejemplo de arriba como schema completo.';

  return `${INTRO[locale]}

${RULES[locale]}

Formato exacto (schema v2):
${EXAMPLE}

${schemaSection}`;
}
