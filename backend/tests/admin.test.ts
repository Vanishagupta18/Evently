import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { api, bearer, createEvent, db, loginAdmin, registerCustomer, resetDatabase } from './helpers/app.js';

let admin: string;
let clara: Awaited<ReturnType<typeof registerCustomer>>;

beforeEach(async () => {
  await resetDatabase();
  admin = (await loginAdmin()).token;
  clara = await registerCustomer();
  const upcoming = await createEvent(admin, { code: 'UP', startsAt: '2027-01-20T10:00:00Z' });
  await createEvent(admin, { code: 'PAST', startsAt: '2027-01-01T10:00:00Z' });
  const removed = await createEvent(admin, { code: 'GONE' });
  await api().delete(`/api/events/${removed.id}`).set(bearer(admin));
  await api().post(`/api/events/${upcoming.id}/book`).set(bearer(clara.token)).send({ tickets: 2 });
});
afterAll(() => db.$disconnect());

const get = (url: string) => api().get(url).set(bearer(admin));

describe('administrator views', () => {
  it('lists past and upcoming events, without deleted ones', async () => {
    const res = await get('/api/admin/events');

    expect(res.body.events.map((e: { code: string }) => e.code)).toEqual(['PAST', 'UP']);
  });

  it('summarises events, bookings and seats', async () => {
    const res = await get('/api/admin/overview');

    expect(res.body).toEqual({
      totalEvents: 2,
      categories: 1,
      totalBookings: 1,
      ticketsSold: 2,
      bookingsLast7Days: 1,
      upcomingEvents: 1,
      upcomingNext30Days: 1,
      availableSeats: 18,
      totalCapacity: 20,
    });
  });

  it('does not count cancelled bookings as tickets sold', async () => {
    const mine = await api().get('/api/bookings/me').set(bearer(clara.token));
    await api().post(`/api/bookings/${mine.body.bookings[0].id}/cancel`).set(bearer(clara.token)).expect(200);

    const res = await get('/api/admin/overview');

    expect(res.body).toMatchObject({ totalBookings: 1, ticketsSold: 0, availableSeats: 20 });
  });

  it('lists all bookings with the customer name', async () => {
    const res = await get('/api/admin/bookings');

    expect(res.body.bookings).toHaveLength(1);
    expect(res.body.bookings[0]).toMatchObject({ customerName: 'Clara Vance', tickets: 2, totalPrice: 96 });
  });
});
