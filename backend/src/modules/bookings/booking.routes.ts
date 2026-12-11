import { Router } from 'express';
import { parseId } from '../../lib/ids.js';
import type { createBookingService } from './booking.service.js';

type Service = ReturnType<typeof createBookingService>;

export function bookingRoutes(service: Service) {
  const router = Router();
  const id = (raw: unknown) => parseId(raw, 'Booking');

  router.get('/me', async (req, res) => {
    res.json({ bookings: await service.listMine(req.user!.id) });
  });

  router.get('/:id', async (req, res) => {
    res.json({ booking: await service.get(req.user!.id, id(req.params.id)) });
  });

  router.post('/:id/cancel', async (req, res) => {
    res.json({ booking: await service.cancel(req.user!.id, id(req.params.id)) });
  });

  return router;
}
