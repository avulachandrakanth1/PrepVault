/** Prints new secrets. Run once per environment and paste each value where its label says. */
import { generateKeyPairSync, randomBytes } from 'node:crypto';
import { pathToFileURL } from 'node:url';

export function generateSecrets() {
  const { privateKey, publicKey } = generateKeyPairSync('ed25519', {
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
    publicKeyEncoding: { type: 'spki', format: 'pem' },
  });
  return {
    PROXY_SECRET: randomBytes(32).toString('hex'),
    INTERNAL_TOKEN_PRIVATE_KEY: Buffer.from(privateKey).toString('base64'),
    INTERNAL_TOKEN_PUBLIC_KEY: Buffer.from(publicKey).toString('base64'),
  };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const s = generateSecrets();
  const password = () => randomBytes(24).toString('hex');
  console.log(`Gateway on Render AND Cloudflare Pages:
PROXY_SECRET=${s.PROXY_SECRET}

Gateway on Render only:
INTERNAL_TOKEN_PRIVATE_KEY=${s.INTERNAL_TOKEN_PRIVATE_KEY}

notes-service and practice-service on Render:
INTERNAL_TOKEN_PUBLIC_KEY=${s.INTERNAL_TOKEN_PUBLIC_KEY}

Database passwords for tools/setup-database.mjs:
AUTH_DB_PASSWORD=${password()}
NOTES_DB_PASSWORD=${password()}
PRACTICE_DB_PASSWORD=${password()}`);
}
