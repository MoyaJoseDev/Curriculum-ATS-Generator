import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import Ajv2020 from 'ajv/dist/2020';
import { describe, expect, it } from 'vitest';
import { createEmptyCv, serializeCv, toExportObject } from './schema';
import { createSampleCv } from './sample';

const schemaPath = fileURLToPath(new URL('../../public/cv.schema.json', import.meta.url));
const schema = JSON.parse(readFileSync(schemaPath, 'utf8')) as Record<string, unknown>;
const ajv = new Ajv2020({ strict: false, allErrors: true });
const validate = ajv.compile(schema);

describe('contrato JSON Schema', () => {
  it('el CV de ejemplo en los tres idiomas valida contra el schema publicado', () => {
    for (const locale of ['es', 'en', 'pt'] as const) {
      const data = createSampleCv(locale);
      expect(validate(toExportObject(data)), JSON.stringify(validate.errors)).toBe(true);
    }
  });

  it('el JSON serializado y parseado mantiene el contrato', () => {
    const data = createEmptyCv('en');
    data.personalInfo.fullName = 'Ana Pérez';
    data.skills = ['TypeScript'];
    const roundTrip = JSON.parse(serializeCv(data)) as Record<string, unknown>;
    expect(validate(roundTrip), JSON.stringify(validate.errors)).toBe(true);
  });

  it('rechaza un objeto incompleto', () => {
    expect(validate({ personalInfo: {} })).toBe(false);
  });
});
