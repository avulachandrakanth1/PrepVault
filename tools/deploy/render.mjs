/** Starts a Render deployment for each changed service, then waits until that commit is live. */
import { execFileSync } from 'node:child_process';
import { required, waitUntil } from './wait-until.mjs';

const SERVICES = ['gateway', 'notes-service', 'practice-service'];
const commit = required('GITHUB_SHA');

const affected = JSON.parse(
  execFileSync('npx', ['nx', 'show', 'projects', '--affected', '--json'], { encoding: 'utf8' }),
);
const changed = SERVICES.filter((service) => affected.includes(service));
console.log(`Services to deploy: ${changed.join(', ') || 'none'}`);

await Promise.all(changed.map(deploy));

async function deploy(service) {
  const prefix = service.toUpperCase().replaceAll('-', '_');
  const hook = new URL(required(`${prefix}_DEPLOY_HOOK`));
  hook.searchParams.set('ref', commit);

  const response = await fetch(hook, { method: 'POST' });
  if (!response.ok) throw new Error(`Render refused to deploy ${service}: ${response.status}`);

  const healthUrl = new URL('/health', required(`${prefix}_URL`));
  await waitUntil(
    `${service} runs commit ${commit.slice(0, 7)}`,
    async () => {
      const health = await fetch(healthUrl, { signal: AbortSignal.timeout(60_000) });
      return (await health.json()).commit === commit;
    },
    { timeoutMs: 20 * 60_000 },
  );
}
