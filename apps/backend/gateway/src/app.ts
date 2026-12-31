import {
  createBaseApp,
  errorHandler,
  notFoundHandler,
  type Logger,
} from '@prepvault/backend-common';
import type { Express } from 'express';
import { limitRequests } from './middleware/rate-limit';
import { requireProxySecret } from './middleware/require-proxy-secret';
import { systemRoutes } from './system/system.routes';
import type { CheckReadiness } from './system/system.service';

export interface AppDependencies {
  commit: string;
  logger: Logger;
  proxySecret: string;
  checkReadiness: CheckReadiness;
  maxRequestsPerMinute?: number;
}

/** Read this from top to bottom: it is the path every request takes. */
export function createApp(deps: AppDependencies): Express {
  const app = createBaseApp({ service: 'gateway', ...deps });

  // Order matters: the rate limiter trusts a header that only the proxy may set.
  app.use(requireProxySecret(deps.proxySecret));
  app.use(limitRequests(deps.maxRequestsPerMinute ?? 200));

  app.use('/api/system', systemRoutes(deps.checkReadiness));

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
