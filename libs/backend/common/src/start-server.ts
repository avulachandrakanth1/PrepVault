import type { Express } from 'express';
import type { Logger } from './logger';

export interface StartServerOptions {
  app: Express;
  port: number;
  logger: Logger;
  onShutdown: () => Promise<void>;
}

/** Render sends SIGTERM before replacing a service: finish open requests, then close the database. */
export function startServer({ app, port, logger, onShutdown }: StartServerOptions): void {
  const server = app.listen(port, (error) => {
    if (error) {
      logger.error({ err: error }, 'Could not start');
      process.exit(1);
    }
    logger.info({ port }, 'Listening');
  });

  const shutdown = (signal: string) => {
    logger.info({ signal }, 'Shutting down');
    server.close(() => {
      onShutdown()
        .catch((error: unknown) => logger.error({ err: error }, 'Shutdown failed'))
        .finally(() => process.exit(0));
    });
  };
  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);
}
