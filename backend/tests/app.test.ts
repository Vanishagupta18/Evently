import request from 'supertest';
import { afterAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import type { Db } from '../src/db/client.js';
import { api, db, JWT_SECRET } from './helpers/app.js';

afterAll(() => db.$disconnect());

describe('API error responses', () => {
  it('answers an unknown route with a JSON 404', async () => {
    const response = await api().get('/api/does-not-exist');

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: { message: 'Route not found' } });
  });

  it('answers a malformed JSON body with a JSON 400', async () => {
    const response = await api()
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email":');

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: { message: 'Request body is not valid JSON' } });
  });
});

describe('root route', () => {
  it('says what the service is and where the website lives, without authentication', async () => {
    const response = await api().get('/');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ name: 'Evently API', status: 'running', frontend: 'http://localhost:5173' });
  });

  it('points to the configured website, using the first allowed origin', async () => {
    const app = createApp({ db, jwtSecret: JWT_SECRET, corsOrigin: 'https://evently.example,https://other.example' });

    const response = await request(app).get('/');

    expect(response.body.frontend).toBe('https://evently.example');
  });

  it('does not expose configuration or secrets', async () => {
    const text = JSON.stringify((await api().get('/')).body);

    expect(text).not.toContain(JWT_SECRET);
    expect(text).not.toMatch(/postgres(ql)?:\/\//);
  });

  it('leaves the protected API protected', async () => {
    expect((await api().get('/api/bookings/me')).status).toBe(401);
    expect((await api().get('/api/admin/overview')).status).toBe(401);
  });
});

describe('health endpoint', () => {
  it('reports healthy when the database answers', async () => {
    const response = await api().get('/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok', database: 'up' });
  });

  it('reports 503 without leaking the reason when the database is unreachable', async () => {
    const broken = { $queryRaw: async () => { throw new Error('connect ECONNREFUSED postgres://user:secret@db:5432'); } } as unknown as Db;
    const app = createApp({ db: broken, jwtSecret: JWT_SECRET });

    const response = await request(app).get('/health');

    expect(response.status).toBe(503);
    expect(response.body).toEqual({ status: 'unavailable', database: 'down' });
  });
});

describe('CORS', () => {
  const app = () => createApp({ db, jwtSecret: JWT_SECRET, corsOrigin: 'https://a.example, https://b.example' });

  it('allows each configured origin, even when the list has spaces after the commas', async () => {
    for (const origin of ['https://a.example', 'https://b.example']) {
      const res = await request(app()).get('/health').set('Origin', origin);
      expect(res.headers['access-control-allow-origin']).toBe(origin);
    }
  });

  it('does not allow other origins', async () => {
    const res = await request(app()).get('/health').set('Origin', 'https://evil.example');
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });
});
