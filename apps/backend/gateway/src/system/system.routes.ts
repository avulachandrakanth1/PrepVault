import { Router } from 'express';
import type { CheckReadiness } from './system.service';

export function systemRoutes(checkReadiness: CheckReadiness): Router {
  const router = Router();
  router.post('/wake', async (_req, res) => {
    res.json(await checkReadiness());
  });
  return router;
}
