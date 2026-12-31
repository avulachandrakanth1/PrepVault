import { errorBody } from '@prepvault/backend-common';
import type { RequestHandler } from 'express';
import { ipKeyGenerator, rateLimit } from 'express-rate-limit';

/**
 * Counts requests per visitor. The count is kept in memory, which is enough because the free
 * plan runs exactly one gateway. More instances would need a shared store such as Redis.
 */
export function limitRequests(maxPerMinute: number): RequestHandler {
  return rateLimit({
    windowMs: 60_000,
    limit: maxPerMinute,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    // The proxy sets x-client-ip. It can be trusted because the proxy secret was checked first.
    keyGenerator: (req) => ipKeyGenerator(req.get('x-client-ip') ?? req.ip ?? 'unknown'),
    handler: (_req, res) => {
      res
        .status(429)
        .json(errorBody('RATE_LIMITED', 'Too many requests. Please wait a minute and try again.'));
    },
  });
}
