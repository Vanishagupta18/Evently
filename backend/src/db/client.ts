import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';

export function createDb(connectionString: string): PrismaClient {
  return new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
    // Bookings for one event queue on its row lock, so allow time under load.
    transactionOptions: { maxWait: 10_000, timeout: 15_000 },
  });
}

export type Db = PrismaClient;
