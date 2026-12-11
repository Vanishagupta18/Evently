import { Router } from 'express';
import type { createAdminService } from './admin.service.js';

export function adminRoutes(service: ReturnType<typeof createAdminService>) {
  const router = Router();

  router.get('/overview', async (_req, res) => {
    res.json(await service.overview());
  });
  router.get('/events', async (_req, res) => {
    res.json({ events: await service.events() });
  });
  router.get('/bookings', async (_req, res) => {
    res.json({ bookings: await service.bookings() });
  });

  return router;
}
