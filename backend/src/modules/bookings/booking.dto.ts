import type { Booking, Event } from '../../generated/prisma/client.js';
import { toEvent } from '../events/event.dto.js';

export const toBooking = (booking: Booking & { event: Event }, now: Date) => ({
  id: booking.id,
  tickets: booking.tickets,
  totalPrice: booking.totalPrice.toNumber(),
  status: booking.status,
  bookedAt: booking.bookedAt.toISOString(),
  canCancel: booking.status === 'CONFIRMED' && booking.event.startsAt > now,
  event: toEvent(booking.event),
});
