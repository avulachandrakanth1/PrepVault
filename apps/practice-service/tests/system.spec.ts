import {
  createInternalTokenSigner,
  createInternalTokenVerifier,
  createLogger,
  type SignInternalToken,
} from '@prepvault/server-common';
import type { Express } from 'express';
import { exportPKCS8, exportSPKI, generateKeyPair } from 'jose';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { createDatabase } from '../src/database';

const database = createDatabase(
  process.env['PRACTICE_DATABASE_URL'] ??
    'postgresql://practice_app:practice_local@localhost:5433/prepvault',
);
let app: Express;
let sign: SignInternalToken;

beforeAll(async () => {
  const { privateKey, publicKey } = await generateKeyPair('EdDSA', { extractable: true });
  sign = await createInternalTokenSigner(await exportPKCS8(privateKey));
  app = createApp({
    commit: 'test',
    logger: createLogger('practice-service', 'silent'),
    database,
    verifyInternalToken: await createInternalTokenVerifier(
      await exportSPKI(publicKey),
      'practice-service',
    ),
  });
});

afterAll(() => database.$disconnect());

describe('practice-service', () => {
  it('reports its health without a token', async () => {
    const res = await request(app).get('/health').expect(200);
    expect(res.body).toEqual({ status: 'ok', service: 'practice-service', commit: 'test' });
  });

  it('rejects requests that did not come from the gateway', async () => {
    const res = await request(app).get('/ready').expect(401);
    expect(res.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('rejects a token made for another service', async () => {
    const token = await sign('notes-service');
    await request(app).get('/ready').auth(token, { type: 'bearer' }).expect(401);
  });

  it('is ready when the database answers', async () => {
    const token = await sign('practice-service');
    await request(app).get('/ready').auth(token, { type: 'bearer' }).expect(200);
  });

  it('is not ready when the database is unreachable', async () => {
    const broken = createDatabase('postgresql://nobody:wrong@localhost:1/none');
    const verifyInternalToken = async () => undefined;
    const logger = createLogger('practice-service', 'silent');
    const brokenApp = createApp({ commit: 'test', logger, database: broken, verifyInternalToken });

    const res = await request(brokenApp).get('/ready').auth('any', { type: 'bearer' }).expect(503);
    expect(res.body.error.code).toBe('SERVER_STARTING');
  });

  it('can only use its own schema', async () => {
    const rows = await database.$queryRaw<{ schema: string; allowed: boolean }[]>`
      SELECT nspname::text AS schema, has_schema_privilege(nspname, 'USAGE') AS allowed
      FROM pg_namespace WHERE nspname IN ('auth', 'notes', 'practice')`;
    expect(rows).toHaveLength(3);
    expect(rows.filter((row) => row.allowed).map((row) => row.schema)).toEqual(['practice']);
  });

  it('answers unknown addresses with a JSON 404', async () => {
    const token = await sign('practice-service');
    const res = await request(app).get('/nope').auth(token, { type: 'bearer' }).expect(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});
