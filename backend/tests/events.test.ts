import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import {
  api, bearer, clock, createEvent, db, eventInput, loginAdmin, registerCustomer, resetDatabase,
} from './helpers/app.js';

let admin: string;
let customer: string;

beforeEach(async () => {
  await resetDatabase();
  admin = (await loginAdmin()).token;
  customer = (await registerCustomer()).token;
});
afterAll(() => db.$disconnect());

const post = (body: object) => api().post('/api/events').set(bearer(admin)).send(body);
const put = (id: number, body: object) => api().put(`/api/events/${id}`).set(bearer(admin)).send(body);
const get = (url: string) => api().get(url).set(bearer(customer));

describe('creating events', () => {
  it('stores the instant in UTC and starts with every seat available', async () => {
    const res = await post(eventInput());

    expect(res.status).toBe(201);
    expect(res.body.event).toMatchObject({
      id: 1,
      code: 'EVT-1042',
      startsAt: '2027-02-21T03:30:00.000Z',
      timezone: 'America/Los_Angeles',
      price: 48,
      capacity: 20,
      seatsAvailable: 20,
      description: '',
    });
  });

  it('rejects a duplicate code, ignoring case and spaces', async () => {
    await createEvent(admin);
    const res = await post(eventInput({ code: ' evt-1042 ', name: 'Other' }));

    expect(res.status).toBe(409);
    expect(res.body.error.message).toBe('An event with code EVT-1042 already exists');
  });

  it('lets only one of two simultaneous requests claim a code', async () => {
    const results = await Promise.all([post(eventInput()), post(eventInput())]);

    expect(results.map((r) => r.status).sort()).toEqual([201, 409]);
    expect(await db.event.count()).toBe(1);
  });

  it.each([
    ['code', { code: '' }],
    ['name', { name: undefined }],
    ['venue', { venue: ' ' }],
    ['category', { category: '' }],
    ['startsAt', { startsAt: '2027-02-20 19:30' }],
    ['timezone', { timezone: 'Mars/Olympus' }],
    ['price', { price: -1 }],
    ['price', { price: 1.005 }],
    ['capacity', { capacity: 2.5 }],
    ['capacity', { capacity: -1 }],
  ])('rejects an invalid %s', async (field, override) => {
    const res = await post(eventInput(override));

    expect(res.status).toBe(400);
    expect(res.body.error.fields).toHaveProperty(field);
  });
});

describe('listing and reading events', () => {
  it('lists upcoming events only, soonest first', async () => {
    await createEvent(admin, { code: 'LATER', startsAt: '2027-03-01T10:00:00Z' });
    await createEvent(admin, { code: 'SOON', startsAt: '2027-01-11T10:00:00Z' });
    await createEvent(admin, { code: 'PAST', startsAt: '2027-01-09T10:00:00Z' });
    await createEvent(admin, { code: 'NOW', startsAt: clock.now.toISOString() });

    const res = await get('/api/events');

    expect(res.body.events.map((e: { code: string }) => e.code)).toEqual(['SOON', 'LATER']);
  });

  it('returns one event, including one that has already started', async () => {
    const { id } = await createEvent(admin, { startsAt: '2027-01-09T10:00:00Z' });

    const res = await get(`/api/events/${id}`);

    expect(res.status).toBe(200);
    expect(res.body.event.id).toBe(id);
  });

  it.each(['999', 'abc', '99999999999'])('returns 404 for event id %s', async (id) => {
    expect((await get(`/api/events/${id}`)).status).toBe(404);
  });
});

describe('searching events', () => {
  beforeEach(async () => {
    await createEvent(admin, { code: 'A', name: 'Jazz Night', venue: 'Cedar Room, Portland', category: 'concert', price: 40, startsAt: '2027-02-01T20:00:00-08:00' });
    await createEvent(admin, { code: 'B', name: 'Clay Workshop', venue: 'Alder Studio, Seattle', category: 'Craft', price: 85, startsAt: '2027-02-05T10:00:00-08:00' });
    await createEvent(admin, { code: 'C', name: 'Tech Summit', venue: 'Jazz Hall, Pune', category: 'conference', price: 120, startsAt: '2027-02-10T09:00:00+05:30', timezone: 'Asia/Kolkata' });
    await createEvent(admin, { code: 'OLD', name: 'Jazz Matinee', startsAt: '2027-01-01T10:00:00Z' });
  });

  const codes = async (query: string) => {
    const res = await get(`/api/events/search?${query}`);
    expect(res.status).toBe(200);
    return res.body.events.map((e: { code: string }) => e.code);
  };

  it.each([
    ['name=jazz', ['A']],
    ['venue=SEATTLE', ['B']],
    ['category=concert', ['A']],
    ['q=jazz', ['A', 'C']],
    ['minPrice=40&maxPrice=85', ['A', 'B']],
    ['name=clay&maxPrice=50', []],
    ['', ['A', 'B', 'C']],
    ['name=&minPrice=', ['A', 'B', 'C']],
  ])('filters by "%s"', async (query, expected) => {
    expect(await codes(query)).toEqual(expected);
  });

  it('applies the date range to the calendar date at the venue, inclusively', async () => {
    // A is 1 Feb in Portland but already 2 Feb in UTC.
    expect(await codes('from=2027-02-01&to=2027-02-01')).toEqual(['A']);
    expect(await codes('from=2027-02-02&to=2027-02-10')).toEqual(['B', 'C']);
  });

  it.each(['from=tomorrow', 'to=2027-02-30', 'from=2027-02-05&to=2027-02-01', 'minPrice=50&maxPrice=10', 'minPrice=abc'])(
    'rejects "%s"',
    async (query) => {
      expect((await get(`/api/events/search?${query}`)).status).toBe(400);
    },
  );
});

describe('updating events', () => {
  it('changes only the fields sent', async () => {
    const { id } = await createEvent(admin);

    const res = await put(id, { name: 'New name', price: 50.5 });

    expect(res.status).toBe(200);
    expect(res.body.event).toMatchObject({ name: 'New name', price: 50.5, code: 'EVT-1042', capacity: 20 });
  });

  it('rejects another event\'s code but accepts its own', async () => {
    await createEvent(admin);
    const { id } = await createEvent(admin, { code: 'EVT-2' });

    expect((await put(id, { code: 'evt-1042' })).status).toBe(409);
    expect((await put(id, { code: 'EVT-2' })).status).toBe(200);
  });

  it('keeps booked seats when capacity changes and never goes below them', async () => {
    const { id } = await createEvent(admin);
    // As if 8 tickets are booked.
    await db.event.update({ where: { id }, data: { seatsAvailable: 12 } });

    expect((await put(id, { capacity: 10 })).body.event).toMatchObject({ capacity: 10, seatsAvailable: 2 });
    const tooSmall = await put(id, { capacity: 7 });
    expect(tooSmall.status).toBe(409);
    expect(tooSmall.body.error.message).toBe('Capacity cannot be lower than the 8 tickets already booked');
    expect((await put(id, { capacity: 8 })).body.event.seatsAvailable).toBe(0);
  });

  it('returns 404 for a missing event', async () => {
    expect((await put(999, { name: 'x' })).status).toBe(404);
  });
});

describe('adding seats', () => {
  const addSeats = (id: number, body: object) => api().post(`/api/events/${id}/add-seats`).set(bearer(admin)).send(body);

  it('raises capacity and availability together', async () => {
    const { id } = await createEvent(admin);

    const res = await addSeats(id, { seats: 50 });

    expect(res.body.event).toMatchObject({ capacity: 70, seatsAvailable: 70 });
  });

  it('does not lose seats when two requests arrive together', async () => {
    const { id } = await createEvent(admin);

    await Promise.all([addSeats(id, { seats: 5 }), addSeats(id, { seats: 7 })]);

    expect(await db.event.findUniqueOrThrow({ where: { id } })).toMatchObject({ capacity: 32, seatsAvailable: 32 });
  });

  it.each([0, -5, 1.5, '10', undefined, 2_147_483_647])('rejects seats = %s', async (seats) => {
    const { id } = await createEvent(admin);

    expect((await addSeats(id, { seats })).status).toBe(400);
  });

  it('returns 404 for a missing event', async () => {
    expect((await addSeats(999, { seats: 1 })).status).toBe(404);
  });
});

describe('deleting events', () => {
  const remove = (id: number) => api().delete(`/api/events/${id}`).set(bearer(admin));

  it('hides the event but keeps the row', async () => {
    const { id } = await createEvent(admin);

    expect((await remove(id)).status).toBe(204);

    expect((await get('/api/events')).body.events).toEqual([]);
    expect((await get('/api/events/search?name=candle')).body.events).toEqual([]);
    expect((await get(`/api/events/${id}`)).status).toBe(404);
    expect((await put(id, { name: 'x' })).status).toBe(404);
    expect(await db.event.count()).toBe(1);
  });

  it('keeps the code reserved and reports a second delete as 404', async () => {
    const { id } = await createEvent(admin);
    await remove(id);

    expect((await remove(id)).status).toBe(404);
    expect((await post(eventInput())).status).toBe(409);
  });
});

describe('event images', () => {
  const create = (body: Record<string, unknown>) => post(eventInput(body));

  it('has no image unless one is given, and treats a blank value as none', async () => {
    expect((await create({})).body.event.imageUrl).toBeNull();
    expect((await create({ code: 'BLANK', imageUrl: '   ' })).body.event.imageUrl).toBeNull();
  });

  it.each(['https://images.example/photo.jpg', 'http://images.example/photo.jpg', '/events/quartet.svg'])(
    'stores and returns %s',
    async (imageUrl) => {
      const res = await create({ imageUrl });

      expect(res.status).toBe(201);
      expect(res.body.event.imageUrl).toBe(imageUrl);
      const read = await api().get(`/api/events/${res.body.event.id}`).set(bearer(admin));
      expect(read.body.event.imageUrl).toBe(imageUrl);
    },
  );

  it.each([
    ['a script URL', 'javascript:alert(1)'],
    ['an inline data URL', 'data:image/svg+xml;base64,AAAA'],
    ['a protocol-relative URL', '//evil.example/x.png'],
    ['an FTP URL', 'ftp://files.example/x.png'],
    ['text that is not a URL', 'not a url'],
    ['a URL containing spaces', 'https://images.example/my photo.png'],
    ['a URL that is too long', `https://images.example/${'a'.repeat(2100)}`],
  ])('rejects %s', async (_label, imageUrl) => {
    const res = await create({ imageUrl });

    expect(res.status).toBe(400);
    expect(res.body.error.fields.imageUrl).toBeDefined();
  });

  it('can set and clear the image when updating', async () => {
    const { id } = (await create({})).body.event;

    expect((await put(id, { imageUrl: '/events/jazz.svg' })).body.event.imageUrl).toBe('/events/jazz.svg');
    expect((await put(id, { imageUrl: null })).body.event.imageUrl).toBeNull();
    expect((await put(id, { imageUrl: 'javascript:alert(1)' })).status).toBe(400);
  });
});
