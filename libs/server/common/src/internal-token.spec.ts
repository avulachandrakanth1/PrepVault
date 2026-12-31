import { exportPKCS8, exportSPKI, generateKeyPair } from 'jose';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import {
  createInternalTokenSigner,
  createInternalTokenVerifier,
  type SignInternalToken,
  type VerifyInternalToken,
} from './internal-token';

async function newKeys() {
  const { privateKey, publicKey } = await generateKeyPair('EdDSA', { extractable: true });
  return { privatePem: await exportPKCS8(privateKey), publicPem: await exportSPKI(publicKey) };
}

describe('internal token', () => {
  let sign: SignInternalToken;
  let verify: VerifyInternalToken;

  beforeAll(async () => {
    const keys = await newKeys();
    sign = await createInternalTokenSigner(keys.privatePem);
    verify = await createInternalTokenVerifier(keys.publicPem, 'notes-service');
  });

  afterEach(() => vi.useRealTimers());

  it('accepts a token signed by the gateway for this service', async () => {
    await expect(verify(await sign('notes-service'))).resolves.toBeUndefined();
  });

  it('rejects a token meant for another service', async () => {
    await expect(verify(await sign('practice-service'))).rejects.toThrow();
  });

  it('rejects a token signed with a different key', async () => {
    const forge = await createInternalTokenSigner((await newKeys()).privatePem);
    await expect(verify(await forge('notes-service'))).rejects.toThrow();
  });

  it('rejects a token older than 60 seconds', async () => {
    vi.useFakeTimers();
    const token = await sign('notes-service');
    vi.advanceTimersByTime(61_000);
    await expect(verify(token)).rejects.toThrow();
  });
});
