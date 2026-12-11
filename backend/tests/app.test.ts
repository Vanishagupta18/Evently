import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';

describe('API error responses', () => {
  it('answers an unknown route with a JSON 404', async () => {
    const response = await request(createApp()).get('/api/does-not-exist');

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: { message: 'Route not found' } });
  });

  it('answers a malformed JSON body with a JSON 400', async () => {
    const response = await request(createApp())
      .post('/api/does-not-exist')
      .set('Content-Type', 'application/json')
      .send('{"tickets":');

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: { message: 'Request body is not valid JSON' } });
  });
});
