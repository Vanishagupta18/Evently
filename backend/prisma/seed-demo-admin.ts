import bcrypt from 'bcryptjs';
import type { Db } from '../src/db/client.js';
import { HASH_ROUNDS } from '../src/modules/auth/auth.service.js';
import { registerSchema } from '../src/modules/auth/auth.schema.js';

export interface DemoAdminConfig {
  email: string;
  password: string;
}

export type DemoAdminResult = { status: 'created' | 'updated' | 'unchanged' };

const credentialRules = registerSchema.pick({ email: true, password: true });

/**
 * Reads DEMO_ADMIN_EMAIL and DEMO_ADMIN_PASSWORD. Returns null when neither is set (the demo account is optional)
 * and throws when only one is set or a value is invalid. Error messages never repeat the password.
 */
export function readDemoAdminConfig(env: Record<string, string | undefined>): DemoAdminConfig | null {
  const email = env.DEMO_ADMIN_EMAIL?.trim();
  const password = env.DEMO_ADMIN_PASSWORD;
  if (!email && !password) return null;
  if (!email) throw new Error('DEMO_ADMIN_EMAIL is missing. Set both DEMO_ADMIN_EMAIL and DEMO_ADMIN_PASSWORD.');
  if (!password) throw new Error('DEMO_ADMIN_PASSWORD is missing. Set both DEMO_ADMIN_EMAIL and DEMO_ADMIN_PASSWORD.');

  const parsed = credentialRules.safeParse({ email, password });
  if (!parsed.success) {
    const reasons = parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`);
    throw new Error(`Invalid demo administrator settings (${reasons.join('; ')})`);
  }
  return parsed.data;
}

interface Options extends DemoAdminConfig {
  /** Emails that must never be touched, such as the owner's own administrator (ADMIN_EMAIL). */
  protectedEmails: string[];
  log?: (message: string) => void;
}

/**
 * Creates or refreshes the dedicated reviewer administrator. Only the row for this one email is ever read or
 * written: customers and other administrators are untouched. Safe to run repeatedly.
 */
export async function seedDemoAdmin(db: Db, { email, password, protectedEmails, log = console.log }: Options): Promise<DemoAdminResult> {
  if (protectedEmails.map((e) => e.toLowerCase()).includes(email)) {
    throw new Error('DEMO_ADMIN_EMAIL must differ from ADMIN_EMAIL. Use a dedicated reviewer address.');
  }

  const existing = await db.user.findUnique({ where: { email } });

  if (!existing) {
    await db.user.create({
      data: { email, name: 'Evently Reviewer', role: 'ADMIN', passwordHash: await bcrypt.hash(password, HASH_ROUNDS) },
    });
    log(`Demo administrator created: ${email}`);
    return { status: 'created' };
  }

  if (existing.role !== 'ADMIN') {
    throw new Error(`${email} already belongs to a customer account. Choose a different DEMO_ADMIN_EMAIL; that account was not changed.`);
  }

  // Compare first so a repeat run with the same password rewrites nothing.
  if (await bcrypt.compare(password, existing.passwordHash)) {
    log(`Demo administrator already up to date: ${email}`);
    return { status: 'unchanged' };
  }

  await db.user.update({ where: { email }, data: { passwordHash: await bcrypt.hash(password, HASH_ROUNDS) } });
  log(`Demo administrator password updated: ${email}`);
  return { status: 'updated' };
}
