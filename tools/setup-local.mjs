/** Creates the .env files for local development. Existing files are never overwritten. */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { generateSecrets } from './generate-secrets.mjs';

const targets = {
  'apps/backend/gateway/.env': 'apps/backend/gateway/.env.example',
  '.dev.vars': '.dev.vars.example',
};

const existing = Object.keys(targets).filter((file) => existsSync(file));
if (existing.length === Object.keys(targets).length) {
  console.log('Local settings already exist. Nothing to do.');
} else if (existing.length > 0) {
  // The files share keys, so filling in only the missing ones would create a mismatch.
  console.error(`Only some settings exist (${existing.join(', ')}). Delete them and run again.`);
  process.exit(1);
} else {
  const secrets = generateSecrets();
  for (const [file, example] of Object.entries(targets)) {
    const content = readFileSync(example, 'utf8').replace(
      /^([A-Z_]+)=<generated>$/gm,
      (_line, name) => `${name}=${secrets[name]}`,
    );
    writeFileSync(file, content);
    console.log(`Created ${file}`);
  }
}
