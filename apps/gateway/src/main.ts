import {
  createInternalTokenSigner,
  createLogger,
  loadEnv,
  startServer,
} from '@prepvault/server-common';
import { createApp } from './app';
import { createDatabase } from './database';
import { envSchema } from './env';
import { createWakeServices } from './system/system.service';

const env = loadEnv(envSchema);
const logger = createLogger('gateway', env.LOG_LEVEL);
const database = createDatabase(env.DATABASE_URL);

const app = createApp({
  commit: env.RENDER_GIT_COMMIT,
  logger,
  database,
  proxySecret: env.PROXY_SECRET,
  wakeServices: createWakeServices({
    notesUrl: env.NOTES_SERVICE_URL,
    practiceUrl: env.PRACTICE_SERVICE_URL,
    signInternalToken: await createInternalTokenSigner(env.INTERNAL_TOKEN_PRIVATE_KEY),
    checkDatabase: () => database.$queryRaw`SELECT 1`,
    logger,
  }),
});

startServer({ app, port: env.PORT, logger, onShutdown: () => database.$disconnect() });
