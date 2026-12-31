import type { ServiceState, WakeResponse } from '@prepvault/contracts';
import type { InternalAudience, Logger, SignInternalToken } from '@prepvault/server-common';

export interface SystemServiceOptions {
  notesUrl: string;
  practiceUrl: string;
  signInternalToken: SignInternalToken;
  checkDatabase: () => Promise<unknown>;
  logger: Logger;
  timeoutMs?: number;
}

export type WakeServices = () => Promise<WakeResponse>;

/**
 * Asks both services if they are ready. The question itself wakes a sleeping service, so a
 * timeout is normal: report "starting" and let the browser ask again.
 */
export function createWakeServices(options: SystemServiceOptions): WakeServices {
  const { signInternalToken, checkDatabase, logger, timeoutMs = 5_000 } = options;

  async function checkService(url: string, audience: InternalAudience): Promise<ServiceState> {
    try {
      const token = await signInternalToken(audience);
      const response = await fetch(new URL('/ready', url), {
        headers: { authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(timeoutMs),
      });
      return response.ok ? 'up' : 'down';
    } catch (error) {
      logger.info({ err: error, audience }, 'Service is not awake yet');
      return 'down';
    }
  }

  async function checkGateway(): Promise<ServiceState> {
    try {
      await checkDatabase();
      return 'up';
    } catch (error) {
      logger.warn({ err: error }, 'Database is not reachable');
      return 'down';
    }
  }

  return async () => {
    const [gateway, notes, practice] = await Promise.all([
      checkGateway(),
      checkService(options.notesUrl, 'notes-service'),
      checkService(options.practiceUrl, 'practice-service'),
    ]);
    const allUp = [gateway, notes, practice].every((state) => state === 'up');
    return { status: allUp ? 'ready' : 'starting', services: { gateway, notes, practice } };
  };
}
