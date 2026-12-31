import { describe, expect, it } from 'vitest';
import { base64Pem, baseEnvSchema, loadEnv } from './env';

const valid = { PORT: '3000', DATABASE_URL: 'postgresql://user:secret-value@localhost/db' };

describe('loadEnv', () => {
  it('converts values and fills in defaults', () => {
    expect(loadEnv(baseEnvSchema, valid)).toMatchObject({ PORT: 3000, RENDER_GIT_COMMIT: 'local' });
  });

  it('names the wrong variable without printing its value', () => {
    const load = () => loadEnv(baseEnvSchema, { ...valid, DATABASE_URL: 'mysql://secret-value' });
    expect(load).toThrow(/DATABASE_URL/);
    expect(load).not.toThrow(/secret-value/);
  });
});

describe('base64Pem', () => {
  it('decodes a PEM key', () => {
    const pem = '-----BEGIN PUBLIC KEY-----\nabc\n-----END PUBLIC KEY-----';
    expect(base64Pem.parse(Buffer.from(pem).toString('base64'))).toBe(pem);
  });

  it('rejects anything else', () => {
    expect(base64Pem.safeParse('not-a-key').success).toBe(false);
  });
});
