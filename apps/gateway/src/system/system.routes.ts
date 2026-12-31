import { Router } from 'express';
import type { WakeServices } from './system.service';

export function systemRoutes(wakeServices: WakeServices): Router {
  const router = Router();
  router.post('/wake', async (_req, res) => {
    res.json(await wakeServices());
  });
  return router;
}
