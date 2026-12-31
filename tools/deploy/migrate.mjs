/** Applies pending migrations for each service over a direct, non-pooled connection. */
import { spawnSync } from 'node:child_process';
import { required } from './wait-until.mjs';

const services = {
  gateway: 'AUTH_DIRECT_URL',
  'notes-service': 'NOTES_DIRECT_URL',
  'practice-service': 'PRACTICE_DIRECT_URL',
};

for (const [service, variable] of Object.entries(services)) {
  const { status } = spawnSync('npx', ['nx', 'run', `${service}:migrate`], {
    stdio: 'inherit',
    env: { ...process.env, DIRECT_DATABASE_URL: required(variable) },
  });
  if (status !== 0) throw new Error(`Migration failed for ${service}`);
}
