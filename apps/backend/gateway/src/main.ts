import { createLogger, loadEnv, startServer } from '@prepvault/backend-common';
import { createApp } from './app';
import { createDatabase } from './database';
import { envSchema } from './env';
import { createCheckReadiness } from './system/system.service';

const env = loadEnv(envSchema);
const logger = createLogger('gateway', env.LOG_LEVEL);
const database = createDatabase(env.DATABASE_URL);

const app = createApp({
  commit: env.RENDER_GIT_COMMIT,
  logger,
  proxySecret: env.PROXY_SECRET,
  checkReadiness: createCheckReadiness({
    checkDatabase: () => database.$queryRaw`SELECT 1`,
    logger,
  }),
});

startServer({ app, port: env.PORT, logger, onShutdown: () => database.$disconnect() });
