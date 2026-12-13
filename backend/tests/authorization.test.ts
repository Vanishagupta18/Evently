import jwt from 'jsonwebtoken';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { api, bearer, createEvent, db, eventInput, JWT_SECRET, loginAdmin, registerCustomer, resetDatabase } from './helpers/app.js';

beforeEach(resetDatabase);
afterAll(() => db.$disconnect());

describe('protected endpoints', () => {
  it.each([
    ['post', '/api/events'],
    ['put', '/api/events/1'],
    ['delete', '/api/events/1'],
    ['post', '/api/events/1/book'],
    ['post', '/api/events/1/add-seats'],
    ['get', '/api/bookings/me'],
    ['post', '/api/bookings/1/cancel'],
  ] as const)('%s %s needs a token', async (method, url) => {
    const res = await api()[method](url);

    expect(res.status).toBe(401);
  });

  it('keeps reading events public, so visitors can browse before they log in', async () => {
    const { token } = await loginAdmin();
    const { id } = await createEvent(token);

    for (const url of ['/api/events', '/api/events/search?q=candlelight', `/api/events/${id}`]) {
      const res = await api().get(url);
      expect(res.status, url).toBe(200);
    }
  });

  it('shows visitors events only, never account data', async () => {
    const { token } = await loginAdmin();
    await createEvent(token);

    const text = JSON.stringify((await api().get('/api/events')).body);

    expect(text).not.toMatch(/email|passwordHash|token/i);
  });

  it('still lets nobody book, change events, or read bookings and admin views without a token', async () => {
    for (const [method, url] of [['get', '/api/bookings/me'], ['get', '/api/admin/overview'], ['get', '/api/admin/events'], ['get', '/api/admin/bookings'], ['post', '/api/events/1/book']] as const) {
      expect((await api()[method](url)).status, `${method} ${url}`).toBe(401);
    }
  });

  it('rejects a token signed with another secret', async () => {
    const forged = jwt.sign({ sub: '1' }, 'another-secret-another-secret-another');
    const res = await api().get('/api/bookings/me').set(bearer(forged));

    expect(res.status).toBe(401);
  });

  it('rejects an expired token', async () => {
    await registerCustomer();
    const expired = jwt.sign({ sub: '1', exp: Math.floor(Date.now() / 1000) - 60 }, JWT_SECRET);
    const res = await api().get('/api/bookings/me').set(bearer(expired));

    expect(res.status).toBe(401);
  });

  it.each([
    ['post', '/api/events'],
    ['put', '/api/events/1'],
    ['delete', '/api/events/1'],
    ['post', '/api/events/1/add-seats'],
    ['get', '/api/admin/overview'],
    ['get', '/api/admin/bookings'],
    ['get', '/api/admin/events'],
  ] as const)('%s %s is forbidden to customers', async (method, url) => {
    const { token } = await registerCustomer();
    const res = await api()[method](url).set(bearer(token)).send(eventInput());

    expect(res.status).toBe(403);
  });
});
