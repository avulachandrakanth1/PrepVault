import { createLogger } from '@prepvault/backend-common';
import { wakeResponseSchema } from '@prepvault/contracts';
import type { Express } from 'express';
import request from 'supertest';
import { afterAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { createDatabase, type Database } from '../src/database';
import { createCheckReadiness } from '../src/system/system.service';

const PROXY_SECRET = 'test-proxy-secret-that-is-32-characters-long';
const logger = createLogger('gateway', 'silent');
const database = createDatabase(
  process.env['AUTH_DATABASE_URL'] ?? 'postgresql://auth_app:auth_local@localhost:5433/prepvault',
);

function createGateway(db: Database = database): Express {
  return createApp({
    commit: 'test',
    logger,
    proxySecret: PROXY_SECRET,
    maxRequestsPerMinute: 3,
    checkReadiness: createCheckReadiness({ checkDatabase: () => db.$queryRaw`SELECT 1`, logger }),
  });
}

const wake = (app: Express, clientIp = '203.0.113.1') =>
  request(app)
    .post('/api/system/wake')
    .set('x-proxy-secret', PROXY_SECRET)
    .set('x-client-ip', clientIp);

describe('gateway', () => {
  afterAll(() => database.$disconnect());

  it('reports its health to anyone', async () => {
    const res = await request(createGateway()).get('/health').expect(200);
    expect(res.body).toEqual({ status: 'ok', service: 'gateway', commit: 'test' });
  });

  it('rejects requests that skip the Cloudflare proxy', async () => {
    const app = createGateway();
    await request(app).post('/api/system/wake').expect(403);
    await request(app).post('/api/system/wake').set('x-proxy-secret', 'wrong').expect(403);
  });

  it('is ready when the database answers', async () => {
    const res = await wake(createGateway()).expect(200);
    expect(wakeResponseSchema.parse(res.body)).toEqual({ status: 'ready' });
  });

  it('reports "starting" while the database is unreachable', async () => {
    const broken = createDatabase('postgresql://nobody:wrong@localhost:1/none');
    const res = await wake(createGateway(broken)).expect(200);
    expect(res.body).toEqual({ status: 'starting' });
  });

  it('limits each visitor separately', async () => {
    const app = createGateway();
    for (let i = 0; i < 3; i++) await wake(app, '203.0.113.7').expect(200);

    const res = await wake(app, '203.0.113.7').expect(429);
    expect(res.body.error.code).toBe('RATE_LIMITED');
    await wake(app, '203.0.113.8').expect(200);
  });

  it('answers unknown addresses with a JSON 404', async () => {
    const res = await request(createGateway())
      .get('/api/nope')
      .set('x-proxy-secret', PROXY_SECRET)
      .expect(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('can use the auth schema but not the public one', async () => {
    const [access] = await database.$queryRaw<{ auth: boolean; public: boolean }[]>`
      SELECT has_schema_privilege('auth', 'USAGE') AS auth,
             has_schema_privilege('public', 'USAGE') AS public`;
    expect(access).toEqual({ auth: true, public: false });
  });
});
