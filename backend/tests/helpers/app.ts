import request from 'supertest';
import { createApp } from '../../src/app.js';
import { createDb } from '../../src/db/client.js';
import { TEST_DATABASE_URL } from './database.js';

export const NOW = new Date('2027-01-10T12:00:00.000Z');
export const JWT_SECRET = 'test-secret-that-is-at-least-32-characters-long';

export const db = createDb(TEST_DATABASE_URL);

/** Tests move this to simulate time passing. */
export const clock = { now: NOW };

export const app = createApp({ db, jwtSecret: JWT_SECRET, clock: () => clock.now });
export const api = () => request(app);

export async function resetDatabase() {
  clock.now = NOW;
  await db.$executeRawUnsafe('TRUNCATE "Booking", "Event", "User" RESTART IDENTITY CASCADE');
}

let userCounter = 0;

export async function registerCustomer(name = 'Clara Vance') {
  userCounter += 1;
  const email = `customer${userCounter}@example.test`;
  const res = await api().post('/api/auth/register').send({ name, email, password: 'correct-horse' });
  if (res.status !== 201) throw new Error(`register failed: ${res.status}`);
  return { token: res.body.token as string, id: res.body.user.id as number, email };
}

export async function loginAdmin() {
  const customer = await registerCustomer('Marcus Sterling');
  // The only way to become an admin is a direct database change, as the seed does.
  await db.user.update({ where: { id: customer.id }, data: { role: 'ADMIN' } });
  return customer;
}

export const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });

export const eventInput = (overrides: Record<string, unknown> = {}) => ({
  code: 'EVT-1042',
  name: 'Candlelight String Quartet',
  venue: 'St. Jude Conservatory, Portland',
  category: 'Music & Live Arts',
  startsAt: '2027-02-20T19:30:00-08:00',
  timezone: 'America/Los_Angeles',
  price: 48,
  capacity: 20,
  ...overrides,
});

export async function createEvent(adminToken: string, overrides: Record<string, unknown> = {}) {
  const res = await api().post('/api/events').set(bearer(adminToken)).send(eventInput(overrides));
  if (res.status !== 201) throw new Error(`create event failed: ${res.status} ${JSON.stringify(res.body)}`);
  return res.body.event as { id: number; seatsAvailable: number; capacity: number };
}
