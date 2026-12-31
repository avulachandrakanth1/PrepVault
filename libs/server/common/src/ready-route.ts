import type { RequestHandler } from 'express';
import { AppError } from './errors';

/** Answers 200 only when the service can really do its job, which includes the database. */
export function readyRoute(checkDatabase: () => Promise<unknown>): RequestHandler {
  return async (req, res) => {
    try {
      await checkDatabase();
    } catch (error) {
      req.log.warn({ err: error }, 'Database is not reachable');
      throw new AppError(503, 'SERVER_STARTING', 'The database is not ready yet.');
    }
    res.json({ status: 'ready' });
  };
}
