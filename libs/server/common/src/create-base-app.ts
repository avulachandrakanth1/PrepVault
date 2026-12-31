import type { HealthResponse } from '@prepvault/contracts';
import express, { type Express } from 'express';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';
import type { Logger } from './logger';

export interface BaseAppOptions {
  service: string;
  commit: string;
  logger: Logger;
}

/**
 * The part that is identical in all three services: safe headers, logging, and a public
 * /health route. /health does not touch the database, so checking it never wakes Neon.
 */
export function createBaseApp({ service, commit, logger }: BaseAppOptions): Express {
  const app = express();
  app.use(helmet());
  app.use(pinoHttp({ logger, autoLogging: { ignore: (req) => req.url === '/health' } }));

  app.get('/health', (_req, res) => {
    const body: HealthResponse = { status: 'ok', service, commit };
    res.json(body);
  });
  return app;
}
