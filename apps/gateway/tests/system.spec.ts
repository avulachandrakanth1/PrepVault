import {
  createInternalTokenSigner,
  createInternalTokenVerifier,
  createLogger,
  requireInternalToken,
  type InternalAudience,
} from '@prepvault/server-common';
import { wakeResponseSchema } from '@prepvault/contracts';
import express, { type Express } from 'express';
import { exportPKCS8, exportSPKI, generateKeyPair } from 'jose';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { createDatabase } from '../src/database';
import { createWakeServices } from '../src/system/system.service';

const PROXY_SECRET = 'test-proxy-secret-that-is-32-characters-long';
const logger = createLogger('gateway', 'silent');
const database = createDatabase(
  process.env['AUTH_DATABASE_URL'] ?? 'postgresql://auth_app:auth_local@localhost:5433/prepvault',
);
const servers: Server[] = [];
let privatePem: string;
let publicPem: string;

/** A small real HTTP server that checks the gateway's token like the real service does. */
async function startFakeService(audience: InternalAudience, delayMs = 0): Promise<string> {
  const app = express();
  app.use(requireInternalToken(await createInternalTokenVerifier(publicPem, audience)));
  app.get('/ready', (_req, res) => {
    setTimeout(() => res.json({ status: 'ready' }), delayMs);
  });
  const server = app.listen(0);
  servers.push(server);
  await new Promise((resolve) => server.once('listening', resolve));
  return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}

async function createGateway(
  urls: { notesUrl: string; practiceUrl: string },
  timeoutMs?: number,
): Promise<Express> {
  return createApp({
    commit: 'test',
    logger,
    database,
    proxySecret: PROXY_SECRET,
    maxRequestsPerMinute: 3,
    wakeServices: createWakeServices({
      ...urls,
      signInternalToken: await createInternalTokenSigner(privatePem),
      checkDatabase: () => database.$queryRaw`SELECT 1`,
      logger,
      timeoutMs,
    }),
  });
}

const wake = (app: Express, clientIp = '203.0.113.1') =>
  request(app)
    .post('/api/system/wake')
    .set('x-proxy-secret', PROXY_SECRET)
    .set('x-client-ip', clientIp);

describe('gateway', () => {
  let app: Express;
  let notesUrl: string;

  beforeAll(async () => {
    const { privateKey, publicKey } = await generateKeyPair('EdDSA', { extractable: true });
    privatePem = await exportPKCS8(privateKey);
    publicPem = await exportSPKI(publicKey);
    notesUrl = await startFakeService('notes-service');
    app = await createGateway({
      notesUrl,
      practiceUrl: await startFakeService('practice-service'),
    });
  });

  afterAll(async () => {
    for (const server of servers) {
      server.close();
      server.closeAllConnections();
    }
    await database.$disconnect();
  });

  it('reports its health to anyone', async () => {
    const res = await request(app).get('/health').expect(200);
    expect(res.body).toEqual({ status: 'ok', service: 'gateway', commit: 'test' });
  });

  it('rejects requests that skip the Cloudflare proxy', async () => {
    await request(app).post('/api/system/wake').expect(403);
    await request(app).post('/api/system/wake').set('x-proxy-secret', 'wrong').expect(403);
  });

  it('is ready when every service accepts its signed token', async () => {
    const res = await wake(app).expect(200);
    expect(wakeResponseSchema.parse(res.body)).toEqual({
      status: 'ready',
      services: { gateway: 'up', notes: 'up', practice: 'up' },
    });
  });

  it('reports "starting" while a service is too slow to answer', async () => {
    const practiceUrl = await startFakeService('practice-service', 10_000);
    const res = await wake(await createGateway({ notesUrl, practiceUrl }, 1_500)).expect(200);
    expect(res.body).toEqual({
      status: 'starting',
      services: { gateway: 'up', notes: 'up', practice: 'down' },
    });
  });

  it('limits each visitor separately', async () => {
    const limited = await createGateway({ notesUrl, practiceUrl: notesUrl });
    for (let i = 0; i < 3; i++) await wake(limited, '203.0.113.7').expect(200);

    const res = await wake(limited, '203.0.113.7').expect(429);
    expect(res.body.error.code).toBe('RATE_LIMITED');
    await wake(limited, '203.0.113.8').expect(200);
  });

  it('can only use its own schema', async () => {
    const rows = await database.$queryRaw<{ schema: string; allowed: boolean }[]>`
      SELECT nspname::text AS schema, has_schema_privilege(nspname, 'USAGE') AS allowed
      FROM pg_namespace WHERE nspname IN ('auth', 'notes', 'practice')`;
    expect(rows).toHaveLength(3);
    expect(rows.filter((row) => row.allowed).map((row) => row.schema)).toEqual(['auth']);
  });
});
