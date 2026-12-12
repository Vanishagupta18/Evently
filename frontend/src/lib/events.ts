import type { EventItem } from '../api/types';

/** Design suggestions; the API accepts any category. */
export const CATEGORIES = [
  'Music & Live Arts', 'Craft & Workshops', 'Food & Drink', 'Architecture & Design',
  'Concert', 'Conference', 'Sports', 'Theatre',
];

/** Display threshold for the warning style only. */
const LOW_SEATS = 10;

export const hasStarted = (event: EventItem) => Date.parse(event.startsAt) <= Date.now();

export function eventStatus(event: EventItem) {
  if (hasStarted(event)) return { label: 'Started', tone: 'muted' as const };
  if (event.seatsAvailable === 0) return { label: 'Sold Out', tone: 'error' as const };
  if (event.seatsAvailable <= LOW_SEATS) return { label: 'Low Seats', tone: 'warning' as const };
  return { label: 'Open', tone: 'success' as const };
}
