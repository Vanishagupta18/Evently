import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { api, db, resetDatabase } from './helpers/app.js';

beforeEach(resetDatabase);
afterAll(() => db.$disconnect());

const newUser = { name: 'Clara Vance', email: 'clara@example.test', password: 'correct-horse' };
const register = (body: object = newUser) => api().post('/api/auth/register').send(body);

describe('POST /api/auth/register', () => {
  it('creates a customer and returns a token without any password data', async () => {
    const res = await register();

    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toEqual({ id: 1, name: 'Clara Vance', email: 'clara@example.test', role: 'CUSTOMER' });
  });

  it('stores a hash, never the password', async () => {
    await register();
    const user = await db.user.findUniqueOrThrow({ where: { email: newUser.email } });

    expect(user.passwordHash).not.toContain(newUser.password);
    expect(user.passwordHash).toMatch(/^\$2[aby]\$/);
  });

  it('ignores a role sent by the client', async () => {
    const res = await register({ ...newUser, role: 'ADMIN' });

    expect(res.body.user.role).toBe('CUSTOMER');
  });

  it('rejects an email already in use, ignoring letter case', async () => {
    await register();
    const res = await register({ ...newUser, email: 'CLARA@example.test' });

    expect(res.status).toBe(409);
    expect(res.body.error.message).toBe('An account with this email already exists');
  });

  it.each([
    ['name', { ...newUser, name: '  ' }],
    ['email', { ...newUser, email: 'not-an-email' }],
    ['password', { ...newUser, password: 'short' }],
  ])('rejects an invalid %s with a field message', async (field, body) => {
    const res = await register(body);

    expect(res.status).toBe(400);
    expect(res.body.error.fields).toHaveProperty(field);
  });
});

describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    await register();
  });

  it('returns a token for correct credentials', async () => {
    const res = await api().post('/api/auth/login').send({ email: newUser.email, password: newUser.password });

    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user.email).toBe(newUser.email);
  });

  it.each([
    ['wrong password', { email: newUser.email, password: 'wrong-password' }],
    ['unknown email', { email: 'nobody@example.test', password: newUser.password }],
  ])('gives the same 401 for a %s', async (_case, body) => {
    const res = await api().post('/api/auth/login').send(body);

    expect(res.status).toBe(401);
    expect(res.body.error.message).toBe('Email or password is incorrect');
  });
});
