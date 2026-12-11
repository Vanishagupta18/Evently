import type { Prisma } from '../../generated/prisma/client.js';

/**
 * Locks one event row until the transaction ends, so that seat counts and the start
 * time cannot change between reading them and writing. Always lock the event before
 * touching its bookings: a single lock order rules out deadlocks.
 */
export async function lockEvent(tx: Prisma.TransactionClient, id: number) {
  await tx.$queryRaw`SELECT 1 FROM "Event" WHERE "id" = ${id} FOR UPDATE`;
  return tx.event.findUnique({ where: { id } });
}
