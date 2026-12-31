import { pino, type Logger } from 'pino';

export type { Logger };

export function createLogger(service: string, level: string): Logger {
  return pino({
    level,
    base: { service },
    // Secrets travel in these headers, so they must never reach the logs.
    redact: ['req.headers.authorization', 'req.headers.cookie', 'req.headers["x-proxy-secret"]'],
  });
}
