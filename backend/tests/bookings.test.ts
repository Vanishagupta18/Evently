import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import {
  api, bearer, clock, createEvent, db, loginAdmin, NOW, registerCustomer, resetDatabase,
} from './helpers/app.js';

let admin: string;
let clara: { token: string; id: number };
let julian: { token: string; id: number };

beforeEach(async () => {
  await resetDatabase();
  admin = (await loginAdmin()).token;
  clara = await registerCustomer();
  julian = await registerCustomer('Julian Mercer');
});
afterAll(() => db.$disconnect());

const book = (eventId: number, body: object, token = clara.token) =>
  api().post(`/api/events/${eventId}/book`).set(bearer(token)).send(body);
const cancel = (bookingId: number, token = clara.token) =>
  api().post(`/api/bookings/${bookingId}/cancel`).set(bearer(token));
const mine = (token = clara.token) => api().get('/api/bookings/me').set(bearer(token));
const seats = async (id: number) => (await db.event.findUniqueOrThrow({ where: { id } })).seatsAvailable;
const startsAt = '2027-02-01T20:00:00.000Z';

describe('booking tickets', () => {
  it('records the user, event, quantity, price at booking time, time and status', async () => {
    const { id } = await createEvent(admin, { price: 48.1 });

    const res = await book(id, { tickets: 3 });

    expect(res.status).toBe(201);
    expect(res.body.booking).toMatchObject({
      tickets: 3,
      totalPrice: 144.3,
      status: 'CONFIRMED',
      bookedAt: NOW.toISOString(),
      event: { id, seatsAvailable: 17 },
    });
    expect((await db.booking.findFirstOrThrow()).userId).toBe(clara.id);
  });

  it('keeps the old total when the price changes later', async () => {
    const { id } = await createEvent(admin);
    await book(id, { tickets: 2 });
    await api().put(`/api/events/${id}`).set(bearer(admin)).send({ price: 100 });

    expect((await mine()).body.bookings[0].totalPrice).toBe(96);
  });

  it.each([0, -1, 1.5, '2', null, undefined])('rejects tickets = %s and leaves seats unchanged', async (tickets) => {
    const { id } = await createEvent(admin);

    const res = await book(id, { tickets });

    expect(res.status).toBe(400);
    expect(res.body.error.fields).toHaveProperty('tickets');
    expect(await seats(id)).toBe(20);
  });

  it('rejects more tickets than are available', async () => {
    const { id } = await createEvent(admin, { capacity: 4 });

    const res = await book(id, { tickets: 5 });

    expect(res.status).toBe(409);
    expect(res.body.error.message).toBe('Only 4 seats are available');
    expect(await seats(id)).toBe(4);
    expect(await db.booking.count()).toBe(0);
  });

  it('allows booking every remaining seat, then reports sold out', async () => {
    const { id } = await createEvent(admin, { capacity: 12 });

    expect((await book(id, { tickets: 12 })).status).toBe(201);
    expect((await book(id, { tickets: 1 })).body.error.message).toBe('This event is sold out');
  });

  it.each([
    ['at its start time', 0],
    ['after it started', 60_000],
  ])('rejects an event %s', async (_case, offset) => {
    const { id } = await createEvent(admin, { startsAt });
    clock.now = new Date(Date.parse(startsAt) + offset);

    const res = await book(id, { tickets: 1 });

    expect(res.status).toBe(409);
    expect(res.body.error.message).toBe('This event has already started');
    expect(await seats(id)).toBe(20);
  });

  it('returns 404 for a deleted or missing event', async () => {
    const { id } = await createEvent(admin);
    await api().delete(`/api/events/${id}`).set(bearer(admin));

    expect((await book(id, { tickets: 1 })).status).toBe(404);
    expect((await book(999, { tickets: 1 })).status).toBe(404);
  });

  it('never oversells under concurrent requests', async () => {
    const { id } = await createEvent(admin, { capacity: 5 });

    const results = await Promise.all(Array.from({ length: 20 }, () => book(id, { tickets: 1 })));

    expect(results.filter((r) => r.status === 201)).toHaveLength(5);
    expect(results.filter((r) => r.status === 409)).toHaveLength(15);
    expect(await seats(id)).toBe(0);
    expect(await db.booking.count()).toBe(5);
  });

  it('stays consistent when capacity is reduced while tickets are being booked', async () => {
    const { id } = await createEvent(admin, { capacity: 10 });

    await Promise.all([
      ...Array.from({ length: 8 }, () => book(id, { tickets: 1 })),
      api().put(`/api/events/${id}`).set(bearer(admin)).send({ capacity: 4 }),
    ]);

    const event = await db.event.findUniqueOrThrow({ where: { id } });
    const sold = await db.booking.aggregate({ _sum: { tickets: true } });
    expect(event.seatsAvailable + (sold._sum.tickets ?? 0)).toBe(event.capacity);
  });
});

describe('my bookings', () => {
  it('lists only the caller\'s bookings, newest first', async () => {
    const first = await createEvent(admin);
    const second = await createEvent(admin, { code: 'EVT-2' });
    await book(first.id, { tickets: 1 });
    clock.now = new Date(NOW.getTime() + 1000);
    await book(second.id, { tickets: 2 });
    await book(first.id, { tickets: 3 }, julian.token);

    const res = await mine();

    expect(res.body.bookings.map((b: { tickets: number }) => b.tickets)).toEqual([2, 1]);
  });

  it('says whether each booking can still be cancelled', async () => {
    const { id } = await createEvent(admin, { startsAt });
    await book(id, { tickets: 1 });

    expect((await mine()).body.bookings[0].canCancel).toBe(true);
    clock.now = new Date(startsAt);
    expect((await mine()).body.bookings[0].canCancel).toBe(false);
  });

  it('returns one booking to its owner only', async () => {
    const { id } = await createEvent(admin);
    const bookingId = (await book(id, { tickets: 1 })).body.booking.id;
    const get = (token: string) => api().get(`/api/bookings/${bookingId}`).set(bearer(token));

    expect((await get(clara.token)).body.booking.id).toBe(bookingId);
    expect((await get(julian.token)).status).toBe(403);
  });
});

describe('cancelling a booking', () => {
  let eventId: number;
  let bookingId: number;

  beforeEach(async () => {
    eventId = (await createEvent(admin, { startsAt })).id;
    bookingId = (await book(eventId, { tickets: 3 })).body.booking.id;
  });

  it('marks it cancelled and returns the seats', async () => {
    const res = await cancel(bookingId);

    expect(res.status).toBe(200);
    expect(res.body.booking).toMatchObject({ status: 'CANCELLED', canCancel: false });
    expect(await seats(eventId)).toBe(20);
  });

  it('cannot be done twice', async () => {
    await cancel(bookingId);

    const res = await cancel(bookingId);

    expect(res.status).toBe(409);
    expect(res.body.error.message).toBe('This booking is already cancelled');
    expect(await seats(eventId)).toBe(20);
  });

  it('restores seats once when requests arrive together', async () => {
    const results = await Promise.all(Array.from({ length: 5 }, () => cancel(bookingId)));

    expect(results.map((r) => r.status).sort()).toEqual([200, 409, 409, 409, 409]);
    expect(await seats(eventId)).toBe(20);
  });

  it.each([
    ['another customer', () => julian.token],
    ['an administrator', () => admin],
  ])('is forbidden to %s', async (_who, token) => {
    expect((await cancel(bookingId, token())).status).toBe(403);
    expect(await seats(eventId)).toBe(17);
  });

  it('is not possible once the event has started', async () => {
    clock.now = new Date(startsAt);

    const res = await cancel(bookingId);

    expect(res.status).toBe(409);
    expect(res.body.error.message).toBe('Bookings cannot be cancelled after the event starts');
    expect(await seats(eventId)).toBe(17);
  });

  it('still works, and history remains, after the event is deleted', async () => {
    await api().delete(`/api/events/${eventId}`).set(bearer(admin));

    expect((await mine()).body.bookings[0].event).toMatchObject({ id: eventId, isDeleted: true });
    expect((await cancel(bookingId)).status).toBe(200);
    expect(await seats(eventId)).toBe(20);
  });

  it('returns 404 for a missing booking', async () => {
    expect((await cancel(999)).status).toBe(404);
  });
});
