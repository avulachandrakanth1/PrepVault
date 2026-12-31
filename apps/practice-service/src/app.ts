import {
  createBaseApp,
  errorHandler,
  notFoundHandler,
  readyRoute,
  requireInternalToken,
  type Logger,
  type VerifyInternalToken,
} from '@prepvault/server-common';
import type { Express } from 'express';
import type { Database } from './database';

export interface AppDependencies {
  commit: string;
  logger: Logger;
  database: Database;
  verifyInternalToken: VerifyInternalToken;
}

export function createApp(deps: AppDependencies): Express {
  const app = createBaseApp({ service: 'practice-service', ...deps });

  // Everything below this line is only reachable through the gateway.
  app.use(requireInternalToken(deps.verifyInternalToken));
  app.get(
    '/ready',
    readyRoute(() => deps.database.$queryRaw`SELECT 1`),
  );

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
