import type { Event } from '../../generated/prisma/client.js';

/** The public shape of an event. */
export const toEvent = (event: Event) => ({
  id: event.id,
  code: event.code,
  name: event.name,
  venue: event.venue,
  category: event.category,
  description: event.description,
  imageUrl: event.imageUrl,
  startsAt: event.startsAt.toISOString(),
  timezone: event.timezone,
  price: event.price.toNumber(),
  capacity: event.capacity,
  seatsAvailable: event.seatsAvailable,
  isDeleted: event.deletedAt !== null,
});
