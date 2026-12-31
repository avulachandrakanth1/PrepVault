import {
  createBaseApp,
  errorHandler,
  notFoundHandler,
  readyRoute,
  type Logger,
} from '@prepvault/server-common';
import type { Express } from 'express';
import type { Database } from './database';
import { limitRequests } from './middleware/rate-limit';
import { requireProxySecret } from './middleware/require-proxy-secret';
import { systemRoutes } from './system/system.routes';
import type { WakeServices } from './system/system.service';

export interface AppDependencies {
  commit: string;
  logger: Logger;
  database: Database;
  proxySecret: string;
  wakeServices: WakeServices;
  maxRequestsPerMinute?: number;
}

export function createApp(deps: AppDependencies): Express {
  const app = createBaseApp({ service: 'gateway', ...deps });

  // Order matters: the rate limiter trusts a header that only the proxy may set.
  app.use(requireProxySecret(deps.proxySecret));
  app.use(limitRequests(deps.maxRequestsPerMinute ?? 200));

  app.get(
    '/ready',
    readyRoute(() => deps.database.$queryRaw`SELECT 1`),
  );
  app.use('/api/system', systemRoutes(deps.wakeServices));

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
