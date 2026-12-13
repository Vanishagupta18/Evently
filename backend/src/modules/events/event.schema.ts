import { z } from 'zod';
import { isTimeZone } from '../../lib/dates.js';
import { MAX_INT } from '../../lib/ids.js';

const text = (label: string, max: number) =>
  z.string(`${label} is required`).trim().min(1, `${label} is required`).max(max, `${label} is too long`);

const price = z
  .number('Price must be a number')
  .min(0, 'Price cannot be negative')
  .max(99_999_999.99, 'Price is too large')
  .refine((value) => Number(value.toFixed(2)) === value, 'Price can have at most two decimal places');

const capacity = z
  .number('Seats must be a number')
  .int('Seats must be a whole number')
  .min(0, 'Seats cannot be negative')
  .max(MAX_INT, 'Too many seats');

/** Absolute http(s) URLs, or a path on the website itself such as /events/quartet.svg. */
function isSafeImageUrl(value: string) {
  if (/\s/.test(value)) return false;
  if (value.startsWith('/')) return !value.startsWith('//') && !value.includes('\\');
  try {
    const { protocol } = new URL(value);
    return protocol === 'https:' || protocol === 'http:';
  } catch {
    return false;
  }
}

const imageUrl = z
  .string('Image URL must be text')
  .trim()
  .max(2048, 'Image URL is too long')
  .nullable()
  .transform((value) => value || null)
  .refine((value) => value === null || isSafeImageUrl(value), 'Image URL must start with https://, http:// or /');

const fields = {
  code: text('Event code', 40).toUpperCase(),
  name: text('Event name', 200),
  venue: text('Venue', 200),
  category: text('Category', 80),
  description: z.string().trim().max(5000, 'Description is too long'),
  startsAt: z.iso
    .datetime({ offset: true, error: 'Date and time must be ISO 8601 with a time zone offset' })
    .transform((value) => new Date(value)),
  timezone: z.string('Time zone is required').refine(isTimeZone, 'Unknown time zone'),
  price,
  capacity,
};

export const createEventSchema = z.object({ ...fields, description: fields.description.default(''), imageUrl: imageUrl.optional() });
export const updateEventSchema = z.object({ ...fields, imageUrl }).partial();

export const addSeatsSchema = z.object({
  seats: z.number('Seats must be a number').int('Seats must be a whole number').min(1, 'Add at least 1 seat').max(MAX_INT, 'Too many seats'),
});

// Empty query parameters mean "no filter".
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value) => (value === '' ? undefined : value), schema.optional());

export const searchSchema = z
  .object({
    q: optional(z.string().trim()),
    name: optional(z.string().trim()),
    venue: optional(z.string().trim()),
    category: optional(z.string().trim()),
    from: optional(z.iso.date('"from" must be a date (YYYY-MM-DD)')),
    to: optional(z.iso.date('"to" must be a date (YYYY-MM-DD)')),
    minPrice: optional(z.coerce.number('Minimum price must be a number').min(0)),
    maxPrice: optional(z.coerce.number('Maximum price must be a number').min(0)),
  })
  .refine((q) => !q.from || !q.to || q.from <= q.to, { path: ['to'], message: 'End date is before start date' })
  .refine((q) => q.minPrice === undefined || q.maxPrice === undefined || q.minPrice <= q.maxPrice, {
    path: ['maxPrice'],
    message: 'Maximum price is below minimum price',
  });

export type CreateEventInput = z.output<typeof createEventSchema>;
export type UpdateEventInput = z.output<typeof updateEventSchema>;
export type SearchInput = z.output<typeof searchSchema>;
