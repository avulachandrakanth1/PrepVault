import {
  createInternalTokenVerifier,
  createLogger,
  loadEnv,
  startServer,
} from '@prepvault/server-common';
import { createApp } from './app';
import { createDatabase } from './database';
import { envSchema } from './env';

const env = loadEnv(envSchema);
const logger = createLogger('notes-service', env.LOG_LEVEL);
const database = createDatabase(env.DATABASE_URL);

const app = createApp({
  commit: env.RENDER_GIT_COMMIT,
  logger,
  database,
  verifyInternalToken: await createInternalTokenVerifier(
    env.INTERNAL_TOKEN_PUBLIC_KEY,
    'notes-service',
  ),
});

startServer({ app, port: env.PORT, logger, onShutdown: () => database.$disconnect() });
