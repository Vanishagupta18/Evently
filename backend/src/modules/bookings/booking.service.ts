import type { Db } from '../../db/client.js';
import { HttpError } from '../../lib/http-error.js';
import { lockEvent } from '../events/event.lock.js';
import { toBooking } from './booking.dto.js';

export function createBookingService(db: Db, clock: () => Date) {
  async function findOwned(bookingId: number, userId: number) {
    const booking = await db.booking.findUnique({ where: { id: bookingId }, include: { event: true } });
    if (!booking) throw new HttpError(404, 'Booking not found');
    if (booking.userId !== userId) throw new HttpError(403, 'This booking belongs to someone else');
    return booking;
  }

  return {
    async book(userId: number, eventId: number, tickets: number) {
      return db.$transaction(async (tx) => {
        // The lock makes concurrent bookings for this event wait their turn.
        const event = await lockEvent(tx, eventId);
        const now = clock();
        if (!event || event.deletedAt) throw new HttpError(404, 'Event not found');
        if (event.startsAt <= now) throw new HttpError(409, 'This event has already started');
        if (event.seatsAvailable === 0) throw new HttpError(409, 'This event is sold out');
        if (tickets > event.seatsAvailable) {
          const seats = event.seatsAvailable === 1 ? '1 seat is' : `${event.seatsAvailable} seats are`;
          throw new HttpError(409, `Only ${seats} available`);
        }

        const updated = await tx.event.update({
          where: { id: eventId },
          data: { seatsAvailable: { decrement: tickets } },
        });
        const booking = await tx.booking.create({
          data: { userId, eventId, tickets, totalPrice: event.price.mul(tickets), bookedAt: now },
        });
        return toBooking({ ...booking, event: updated }, now);
      });
    },

    async listMine(userId: number) {
      const bookings = await db.booking.findMany({
        where: { userId },
        include: { event: true },
        orderBy: [{ bookedAt: 'desc' }, { id: 'desc' }],
      });
      const now = clock();
      return bookings.map((booking) => toBooking(booking, now));
    },

    async get(userId: number, bookingId: number) {
      return toBooking(await findOwned(bookingId, userId), clock());
    },

    async cancel(userId: number, bookingId: number) {
      const { eventId } = await findOwned(bookingId, userId);

      return db.$transaction(async (tx) => {
        const event = await lockEvent(tx, eventId);
        // Re-read under the lock: another request may have cancelled it already.
        const booking = await tx.booking.findUniqueOrThrow({ where: { id: bookingId } });
        const now = clock();
        if (booking.status === 'CANCELLED') throw new HttpError(409, 'This booking is already cancelled');
        if (!event || event.startsAt <= now) {
          throw new HttpError(409, 'Bookings cannot be cancelled after the event starts');
        }

        const cancelled = await tx.booking.update({
          where: { id: bookingId },
          data: { status: 'CANCELLED', cancelledAt: now },
        });
        const updated = await tx.event.update({
          where: { id: eventId },
          data: { seatsAvailable: { increment: booking.tickets } },
        });
        return toBooking({ ...cancelled, event: updated }, now);
      });
    },
  };
}
