import bcrypt from 'bcryptjs';
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { readDemoAdminConfig, seedDemoAdmin } from '../prisma/seed-demo-admin.js';
import { api, db, registerCustomer, resetDatabase } from './helpers/app.js';

beforeEach(resetDatabase);
afterAll(() => db.$disconnect());

const EMAIL = 'demo-admin@evently.example';
const PASSWORD = 'reviewer-pass-2027';
const seed = (overrides: Partial<Parameters<typeof seedDemoAdmin>[1]> = {}) =>
  seedDemoAdmin(db, { email: EMAIL, password: PASSWORD, protectedEmails: [], log: () => {}, ...overrides });
const login = (email: string, password: string) => api().post('/api/auth/login').send({ email, password });

describe('readDemoAdminConfig', () => {
  it('returns nothing when neither variable is set, so the demo account is optional', () => {
    expect(readDemoAdminConfig({})).toBeNull();
    expect(readDemoAdminConfig({ DEMO_ADMIN_EMAIL: '  ', DEMO_ADMIN_PASSWORD: '' })).toBeNull();
  });

  it('normalises the email', () => {
    const config = readDemoAdminConfig({ DEMO_ADMIN_EMAIL: ' Demo-Admin@Evently.Example ', DEMO_ADMIN_PASSWORD: PASSWORD });
    expect(config).toEqual({ email: EMAIL, password: PASSWORD });
  });

  it('refuses a half-configured account instead of skipping it silently', () => {
    expect(() => readDemoAdminConfig({ DEMO_ADMIN_EMAIL: EMAIL })).toThrow(/DEMO_ADMIN_PASSWORD/);
    expect(() => readDemoAdminConfig({ DEMO_ADMIN_PASSWORD: PASSWORD })).toThrow(/DEMO_ADMIN_EMAIL/);
  });

  it('applies the same password rules as registration', () => {
    expect(() => readDemoAdminConfig({ DEMO_ADMIN_EMAIL: EMAIL, DEMO_ADMIN_PASSWORD: 'short' })).toThrow(/8 characters/);
    expect(() => readDemoAdminConfig({ DEMO_ADMIN_EMAIL: EMAIL, DEMO_ADMIN_PASSWORD: 'x'.repeat(73) })).toThrow(/too long/);
  });

  it('rejects an invalid email', () => {
    expect(() => readDemoAdminConfig({ DEMO_ADMIN_EMAIL: 'not-an-email', DEMO_ADMIN_PASSWORD: PASSWORD })).toThrow(/email/i);
  });

  it('never repeats the password in an error message', () => {
    try {
      readDemoAdminConfig({ DEMO_ADMIN_EMAIL: 'not-an-email', DEMO_ADMIN_PASSWORD: PASSWORD });
    } catch (error) {
      expect(String(error)).not.toContain(PASSWORD);
    }
  });
});

describe('seedDemoAdmin', () => {
  it('creates the demo administrator with the ADMIN role and a bcrypt hash', async () => {
    const result = await seed();
    const user = await db.user.findUniqueOrThrow({ where: { email: EMAIL } });

    expect(result).toEqual({ status: 'created' });
    expect(user.role).toBe('ADMIN');
    expect(user.passwordHash).toMatch(/^\$2[aby]\$10\$/);
    expect(user.passwordHash).not.toContain(PASSWORD);
  });

  it('lets the demo administrator log in with the configured credentials', async () => {
    await seed();
    const res = await login(EMAIL, PASSWORD);

    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({ email: EMAIL, role: 'ADMIN' });
  });

  it('rejects a wrong password', async () => {
    await seed();
    const res = await login(EMAIL, 'a-different-password');

    expect(res.status).toBe(401);
    expect(res.body.token).toBeUndefined();
  });

  it('can reach admin routes after logging in', async () => {
    await seed();
    const { body } = await login(EMAIL, PASSWORD);
    const res = await api().get('/api/admin/overview').set('Authorization', `Bearer ${body.token}`);

    expect(res.status).toBe(200);
  });

  it('is safe to run again: nothing changes when the password is the same', async () => {
    await seed();
    const before = await db.user.findUniqueOrThrow({ where: { email: EMAIL } });

    const result = await seed();
    const after = await db.user.findUniqueOrThrow({ where: { email: EMAIL } });

    expect(result).toEqual({ status: 'unchanged' });
    expect(after.passwordHash).toBe(before.passwordHash);
    expect(await db.user.count()).toBe(1);
  });

  it('updates the password of an existing demo administrator when the configured password changes', async () => {
    await seed();

    const result = await seed({ password: 'rotated-password-99' });

    expect(result).toEqual({ status: 'updated' });
    expect((await login(EMAIL, 'rotated-password-99')).status).toBe(200);
    expect((await login(EMAIL, PASSWORD)).status).toBe(401);
  });

  it('keeps the ADMIN role and name of an existing demo administrator', async () => {
    await db.user.create({
      data: { name: 'Reviewer', email: EMAIL, role: 'ADMIN', passwordHash: await bcrypt.hash('old-password-1', 10) },
    });

    await seed();

    const user = await db.user.findUniqueOrThrow({ where: { email: EMAIL } });
    expect(user.role).toBe('ADMIN');
    expect(user.name).toBe('Reviewer');
    expect((await login(EMAIL, PASSWORD)).status).toBe(200);
  });

  it('leaves customer accounts and other administrators untouched', async () => {
    const customer = await registerCustomer();
    const owner = await db.user.create({
      data: { name: 'Owner', email: 'owner@example.test', role: 'ADMIN', passwordHash: await bcrypt.hash('owner-password-1', 10) },
    });
    const before = await db.user.findMany({ where: { id: { in: [customer.id, owner.id] } }, orderBy: { id: 'asc' } });

    await seed();
    await seed({ password: 'rotated-password-99' });

    const after = await db.user.findMany({ where: { id: { in: [customer.id, owner.id] } }, orderBy: { id: 'asc' } });
    expect(after).toEqual(before);
  });

  it('refuses to turn an existing customer into an administrator', async () => {
    const customer = await registerCustomer();
    const before = await db.user.findUniqueOrThrow({ where: { id: customer.id } });

    await expect(seed({ email: customer.email })).rejects.toThrow(/customer/i);

    const after = await db.user.findUniqueOrThrow({ where: { id: customer.id } });
    expect(after).toEqual(before);
  });

  it('refuses to reuse the owner administrator email, so that account is never changed', async () => {
    const owner = await db.user.create({
      data: { name: 'Owner', email: 'owner@example.test', role: 'ADMIN', passwordHash: await bcrypt.hash('owner-password-1', 10) },
    });

    await expect(seed({ email: 'owner@example.test', protectedEmails: ['owner@example.test'] })).rejects.toThrow(/ADMIN_EMAIL/);

    const after = await db.user.findUniqueOrThrow({ where: { id: owner.id } });
    expect(after.passwordHash).toBe(owner.passwordHash);
  });

  it('never writes the password or its hash to the log or to the result', async () => {
    const log = vi.fn();

    const created = await seed({ log });
    const updated = await seed({ log, password: 'rotated-password-99' });
    const hash = (await db.user.findUniqueOrThrow({ where: { email: EMAIL } })).passwordHash;

    const output = JSON.stringify([log.mock.calls, created, updated]);
    expect(output).not.toContain(PASSWORD);
    expect(output).not.toContain('rotated-password-99');
    expect(output).not.toContain(hash);
  });
});

describe('API responses never expose credentials', () => {
  it('omits the password and hash from the login response', async () => {
    await seed();
    const res = await login(EMAIL, PASSWORD);

    expect(JSON.stringify(res.body)).not.toContain(PASSWORD);
    expect(res.body.user).not.toHaveProperty('passwordHash');
  });
});
