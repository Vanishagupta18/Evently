import { Router } from 'express';
import { parseId } from '../../lib/ids.js';
import { validate } from '../../lib/validate.js';
import { requireAdmin } from '../../middleware/auth.js';
import { bookSchema } from '../bookings/booking.schema.js';
import type { createBookingService } from '../bookings/booking.service.js';
import { addSeatsSchema, createEventSchema, searchSchema, updateEventSchema } from './event.schema.js';
import type { createEventService } from './event.service.js';

export function eventRoutes(
  service: ReturnType<typeof createEventService>,
  bookings: ReturnType<typeof createBookingService>,
) {
  const router = Router();
  const id = (raw: unknown) => parseId(raw, 'Event');

  router.get('/', async (_req, res) => {
    res.json({ events: await service.findUpcoming() });
  });

  // Must be declared before "/:id".
  router.get('/search', async (req, res) => {
    res.json({ events: await service.findUpcoming(validate(searchSchema, req.query)) });
  });

  router.get('/:id', async (req, res) => {
    res.json({ event: await service.get(id(req.params.id)) });
  });

  router.post('/:id/book', async (req, res) => {
    const eventId = id(req.params.id);
    const { tickets } = validate(bookSchema, req.body);
    res.status(201).json({ booking: await bookings.book(req.user!.id, eventId, tickets) });
  });

  router.post('/', requireAdmin, async (req, res) => {
    res.status(201).json({ event: await service.create(validate(createEventSchema, req.body)) });
  });

  router.put('/:id', requireAdmin, async (req, res) => {
    res.json({ event: await service.update(id(req.params.id), validate(updateEventSchema, req.body)) });
  });

  router.delete('/:id', requireAdmin, async (req, res) => {
    await service.remove(id(req.params.id));
    res.status(204).end();
  });

  router.post('/:id/add-seats', requireAdmin, async (req, res) => {
    const { seats } = validate(addSeatsSchema, req.body);
    res.json({ event: await service.addSeats(id(req.params.id), seats) });
  });

  return router;
}
