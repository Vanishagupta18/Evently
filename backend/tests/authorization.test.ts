import jwt from 'jsonwebtoken';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { api, bearer, db, eventInput, JWT_SECRET, registerCustomer, resetDatabase } from './helpers/app.js';

beforeEach(resetDatabase);
afterAll(() => db.$disconnect());

describe('protected endpoints', () => {
  it.each([
    ['get', '/api/events'],
    ['get', '/api/events/search'],
    ['get', '/api/events/1'],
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

  it('rejects a token signed with another secret', async () => {
    const forged = jwt.sign({ sub: '1' }, 'another-secret-another-secret-another');
    const res = await api().get('/api/events').set(bearer(forged));

    expect(res.status).toBe(401);
  });

  it('rejects an expired token', async () => {
    await registerCustomer();
    const expired = jwt.sign({ sub: '1', exp: Math.floor(Date.now() / 1000) - 60 }, JWT_SECRET);
    const res = await api().get('/api/events').set(bearer(expired));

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
