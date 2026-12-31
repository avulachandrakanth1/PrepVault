import { AppError } from '@prepvault/backend-common';
import type { RequestHandler } from 'express';
import { createHash, timingSafeEqual } from 'node:crypto';

/** Only the Cloudflare proxy knows this secret, so the public Render URL cannot be used directly. */
export function requireProxySecret(secret: string): RequestHandler {
  const expected = sha256(secret);
  return (req, _res, next) => {
    // Comparing hashes in constant time gives an attacker no hint about how close a guess was.
    if (!timingSafeEqual(sha256(req.get('x-proxy-secret') ?? ''), expected)) {
      throw new AppError(403, 'FORBIDDEN', 'Please use the PrepVault website.');
    }
    next();
  };
}

function sha256(value: string): Buffer {
  return createHash('sha256').update(value).digest();
}
