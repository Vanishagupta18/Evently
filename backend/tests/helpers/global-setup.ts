import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { TEST_DATABASE_URL } from './database.js';

const migrationsDir = fileURLToPath(new URL('../../prisma/migrations', import.meta.url));

/** Rebuilds the test database from the real migration files before the suite runs. */
export default async function setup() {
  const database = new URL(TEST_DATABASE_URL).pathname.slice(1);
  if (!database.endsWith('_test')) {
    throw new Error(`Refusing to wipe "${database}": the test database name must end in _test`);
  }

  const client = new pg.Client({ connectionString: TEST_DATABASE_URL });
  await client.connect();
  try {
    await client.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public;');
    const migrations = readdirSync(migrationsDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort();
    for (const name of migrations) {
      await client.query(readFileSync(path.join(migrationsDir, name, 'migration.sql'), 'utf8'));
    }
  } finally {
    await client.end();
  }
}
