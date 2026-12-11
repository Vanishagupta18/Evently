import type { Db } from '../../db/client.js';
import { Prisma } from '../../generated/prisma/client.js';
import { localDate } from '../../lib/dates.js';
import { HttpError } from '../../lib/http-error.js';
import { MAX_INT } from '../../lib/ids.js';
import { toEvent } from './event.dto.js';
import { lockEvent } from './event.lock.js';
import type { CreateEventInput, SearchInput, UpdateEventInput } from './event.schema.js';

const notFound = () => new HttpError(404, 'Event not found');
const DAY = 24 * 60 * 60 * 1000;

const contains = (value: string) => ({ contains: value, mode: 'insensitive' as const });

/** The unique index, not a prior lookup, decides duplicates, so races are safe. */
async function guardCode<T>(code: string | undefined, write: () => Promise<T>): Promise<T> {
  try {
    return await write();
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw new HttpError(409, `An event with code ${code} already exists`, { code: 'Event code already exists' });
    }
    throw error;
  }
}

export function createEventService(db: Db, clock: () => Date) {
  async function findUpcoming(filters: SearchInput = {}) {
    const { q, name, venue, category, from, to, minPrice, maxPrice } = filters;
    const now = clock();
    const events = await db.event.findMany({
      where: {
        deletedAt: null,
        startsAt: { gt: now },
        ...(name && { name: contains(name) }),
        ...(venue && { venue: contains(venue) }),
        ...(category && { category: { equals: category, mode: 'insensitive' } }),
        ...(q && { OR: [{ name: contains(q) }, { venue: contains(q) }] }),
        price: { gte: minPrice, lte: maxPrice },
        // Coarse window first: no time zone is more than a day from UTC.
        AND: [
          from ? { startsAt: { gte: new Date(Date.parse(from) - DAY) } } : {},
          to ? { startsAt: { lt: new Date(Date.parse(to) + 2 * DAY) } } : {},
        ],
      },
      orderBy: [{ startsAt: 'asc' }, { id: 'asc' }],
    });
    // Then the exact rule: the date as seen at the venue.
    return events
      .filter((event) => {
        const date = localDate(event.startsAt, event.timezone);
        return (!from || date >= from) && (!to || date <= to);
      })
      .map(toEvent);
  }

  return {
    findUpcoming,

    async get(id: number) {
      const event = await db.event.findFirst({ where: { id, deletedAt: null } });
      if (!event) throw notFound();
      return toEvent(event);
    },

    async create(input: CreateEventInput) {
      const event = await guardCode(input.code, () =>
        db.event.create({ data: { ...input, seatsAvailable: input.capacity } }),
      );
      return toEvent(event);
    },

    async update(id: number, input: UpdateEventInput) {
      return guardCode(input.code, () =>
        db.$transaction(async (tx) => {
          const current = await lockEvent(tx, id);
          if (!current || current.deletedAt) throw notFound();

          const booked = current.capacity - current.seatsAvailable;
          if (input.capacity !== undefined && input.capacity < booked) {
            throw new HttpError(409, `Capacity cannot be lower than the ${booked} tickets already booked`, {
              capacity: `At least ${booked} seats are required`,
            });
          }
          const event = await tx.event.update({
            where: { id },
            data: { ...input, ...(input.capacity !== undefined && { seatsAvailable: input.capacity - booked }) },
          });
          return toEvent(event);
        }),
      );
    },

    async addSeats(id: number, seats: number) {
      return db.$transaction(async (tx) => {
        const current = await lockEvent(tx, id);
        if (!current || current.deletedAt) throw notFound();
        if (current.capacity + seats > MAX_INT) {
          throw new HttpError(400, 'Too many seats', { seats: 'Too many seats' });
        }
        const event = await tx.event.update({
          where: { id },
          data: { capacity: { increment: seats }, seatsAvailable: { increment: seats } },
        });
        return toEvent(event);
      });
    },

    async remove(id: number) {
      const { count } = await db.event.updateMany({ where: { id, deletedAt: null }, data: { deletedAt: clock() } });
      if (count === 0) throw notFound();
    },
  };
}
