import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { createDb } from '../src/db/client.js';
import { HASH_ROUNDS } from '../src/modules/auth/auth.service.js';
import { readDemoAdminConfig, seedDemoAdmin } from './seed-demo-admin.js';
import { sampleEvents } from './seed-events.js';

/** Creates the first administrator and sample events. Safe to run more than once. */
async function main() {
  const { DATABASE_URL, ADMIN_PASSWORD } = process.env;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!DATABASE_URL || !email || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 8) {
    throw new Error('Set DATABASE_URL, ADMIN_EMAIL and ADMIN_PASSWORD (at least 8 characters) in .env');
  }

  // Validate the optional reviewer account before touching the database.
  const demoAdmin = readDemoAdminConfig(process.env);

  const db = createDb(DATABASE_URL);
  try {
    const admin = await db.user.upsert({
      where: { email },
      update: { role: 'ADMIN' },
      create: { email, name: 'Evently Admin', role: 'ADMIN', passwordHash: await bcrypt.hash(ADMIN_PASSWORD, HASH_ROUNDS) },
    });

    // A dedicated reviewer administrator, separate from the owner's account above.
    if (demoAdmin) await seedDemoAdmin(db, { ...demoAdmin, protectedEmails: [email] });

    for (const { daysAhead, utcTime, sold, ...event } of sampleEvents) {
      const existing = await db.event.findUnique({ where: { code: event.code } });
      if (existing) {
        // Earlier versions linked temporary remote images. Repair those, but never replace an image an admin chose.
        if (!existing.imageUrl || existing.imageUrl.includes('googleusercontent.com')) {
          await db.event.update({ where: { id: existing.id }, data: { imageUrl: event.imageUrl } });
        }
        continue;
      }

      const startsAt = new Date();
      startsAt.setUTCDate(startsAt.getUTCDate() + daysAhead);
      startsAt.setUTCHours(utcTime[0], utcTime[1], 0, 0);

      await db.event.create({
        data: {
          ...event,
          startsAt,
          timezone: 'America/Los_Angeles',
          seatsAvailable: event.capacity - sold,
          ...(sold > 0 && {
            bookings: { create: { userId: admin.id, tickets: sold, totalPrice: sold * event.price } },
          }),
        },
      });
    }
    console.log(`Seed complete. Administrator: ${email}`);
  } finally {
    await db.$disconnect();
  }
}

await main();
