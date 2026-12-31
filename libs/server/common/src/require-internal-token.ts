import type { RequestHandler } from 'express';
import { AppError } from './errors';
import type { VerifyInternalToken } from './internal-token';

/** Render gives every service a public URL, so each one must refuse callers that skip the gateway. */
export function requireInternalToken(verify: VerifyInternalToken): RequestHandler {
  return async (req, _res, next) => {
    const [scheme, token] = (req.headers.authorization ?? '').split(' ');
    try {
      if (scheme !== 'Bearer' || !token) throw new Error('No bearer token');
      await verify(token);
    } catch {
      throw new AppError(401, 'UNAUTHENTICATED', 'This service only accepts gateway requests.');
    }
    next();
  };
}
