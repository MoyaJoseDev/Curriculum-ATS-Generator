import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const files = process.argv.slice(2);
const targets = files.length > 0 ? files : ['index.html', 'dist/index.html'];

for (const file of targets) {
  const html = readFileSync(file, 'utf8');
  const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  if (!match) {
    console.error(`${file}: no se encontró el JSON-LD`);
    process.exitCode = 1;
    continue;
  }
  console.log(`${file}: sha256-${createHash('sha256').update(match[1], 'utf8').digest('base64')}`);
}
