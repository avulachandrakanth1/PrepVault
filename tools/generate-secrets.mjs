/** Prints new secrets. Run once per environment and paste each value where its label says. */
import { randomBytes } from 'node:crypto';
import { pathToFileURL } from 'node:url';

export function generateSecrets() {
  return { PROXY_SECRET: randomBytes(32).toString('hex') };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(`Gateway on Render AND Cloudflare Pages (the same value in both):
PROXY_SECRET=${generateSecrets().PROXY_SECRET}

Database password for tools/setup-database.mjs:
AUTH_DB_PASSWORD=${randomBytes(24).toString('hex')}`);
}
