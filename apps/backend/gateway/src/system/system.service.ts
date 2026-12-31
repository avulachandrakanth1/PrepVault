import type { WakeResponse } from '@prepvault/contracts';
import type { Logger } from '@prepvault/backend-common';

export interface CheckReadinessOptions {
  checkDatabase: () => Promise<unknown>;
  logger: Logger;
}

export type CheckReadiness = () => Promise<WakeResponse>;

/** An answer proves the gateway is awake. The database sleeps too, so it is checked as well. */
export function createCheckReadiness(options: CheckReadinessOptions): CheckReadiness {
  const { checkDatabase, logger } = options;
  return async () => {
    try {
      await checkDatabase();
      return { status: 'ready' };
    } catch (error) {
      logger.warn({ err: error }, 'Database is not reachable');
      return { status: 'starting' };
    }
  };
}
