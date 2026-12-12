import type { Db } from '../../db/client.js';
import { toBooking } from '../bookings/booking.dto.js';
import { toEvent } from '../events/event.dto.js';

const DAY = 24 * 60 * 60 * 1000;

/** Read-only views for the administrator screens. */
export function createAdminService(db: Db, clock: () => Date) {
  const activeEvents = () =>
    db.event.findMany({ where: { deletedAt: null }, orderBy: [{ startsAt: 'asc' }, { id: 'asc' }] });

  return {
    async events() {
      return (await activeEvents()).map(toEvent);
    },

    async overview() {
      const now = clock();
      const [events, totalBookings, bookingsLast7Days, sold] = await Promise.all([
        activeEvents(),
        db.booking.count(),
        db.booking.count({ where: { bookedAt: { gte: new Date(now.getTime() - 7 * DAY) } } }),
        db.booking.aggregate({ where: { status: 'CONFIRMED' }, _sum: { tickets: true } }),
      ]);
      const upcoming = events.filter((event) => event.startsAt > now);
      return {
        totalEvents: events.length,
        categories: new Set(events.map((event) => event.category)).size,
        totalBookings,
        ticketsSold: sold._sum.tickets ?? 0,
        bookingsLast7Days,
        upcomingEvents: upcoming.length,
        upcomingNext30Days: upcoming.filter((e) => e.startsAt.getTime() <= now.getTime() + 30 * DAY).length,
        availableSeats: upcoming.reduce((sum, event) => sum + event.seatsAvailable, 0),
        totalCapacity: upcoming.reduce((sum, event) => sum + event.capacity, 0),
      };
    },

    async bookings() {
      const rows = await db.booking.findMany({
        include: { event: true, user: { select: { name: true } } },
        orderBy: [{ bookedAt: 'desc' }, { id: 'desc' }],
      });
      const now = clock();
      return rows.map((row) => ({ ...toBooking(row, now), canCancel: false, customerName: row.user.name }));
    },
  };
}
