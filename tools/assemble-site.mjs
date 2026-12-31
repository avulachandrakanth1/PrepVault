/** Combines the shell and the remotes into the single folder that Cloudflare Pages serves. */
import { cpSync, existsSync, rmSync } from 'node:fs';

const SITE = 'dist/site';
const folders = {
  shell: SITE,
  notes: `${SITE}/mfe/notes`,
};

rmSync(SITE, { recursive: true, force: true });
for (const [app, target] of Object.entries(folders)) {
  const source = `dist/apps/frontend/${app}/browser`;
  if (!existsSync(`${source}/remoteEntry.json`)) {
    throw new Error(`${source} is missing. Build "${app}" first.`);
  }
  cpSync(source, target, { recursive: true });
}
console.log(`Site assembled in ${SITE}`);
