/** Checks the public site as a visitor sees it: pages, all remotes, and all services. */
import { required, waitUntil } from './wait-until.mjs';

const site = required('SITE_URL');
const get = (path, init) =>
  fetch(new URL(path, site), { signal: AbortSignal.timeout(60_000), ...init });

const servesJson = async (path) => {
  const response = await get(path);
  await response.json();
  return response.ok && response.headers.get('cache-control')?.includes('no-store');
};

for (const path of [
  '/federation.manifest.json',
  '/remoteEntry.json',
  '/mfe/notes/remoteEntry.json',
  '/mfe/practice/remoteEntry.json',
  '/mfe/tracker/remoteEntry.json',
]) {
  await waitUntil(`${path} is served and never cached`, () => servesJson(path), {
    timeoutMs: 60_000,
    intervalMs: 5_000,
  });
}

await waitUntil('the home page opens', async () => (await get('/')).ok, { timeoutMs: 60_000 });
await waitUntil(
  'every service and its database are ready',
  async () => {
    const response = await get('/api/system/wake', { method: 'POST' });
    return (await response.json()).status === 'ready';
  },
  { timeoutMs: 5 * 60_000 },
);
