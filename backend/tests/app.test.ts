import { afterAll, describe, expect, it } from 'vitest';
import { api, db } from './helpers/app.js';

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
