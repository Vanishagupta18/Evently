import type { EventItem } from '../api/types';
import { eventStatus } from './events';

export type EventSort = 'date-asc' | 'date-desc' | 'name' | 'price-asc' | 'price-desc';

export interface EventQuery {
  search: string;
  category: string;
  /** One of the labels from eventStatus, or '' for all. */
  status: string;
  sort: EventSort;
}

export const SORT_LABELS: Record<EventSort, string> = {
  'date-asc': 'Date: earliest first',
  'date-desc': 'Date: latest first',
  name: 'Name: A to Z',
  'price-asc': 'Price: low to high',
  'price-desc': 'Price: high to low',
};

export const STATUS_OPTIONS = ['Open', 'Low Seats', 'Sold Out', 'Started'];

const compare: Record<EventSort, (a: EventItem, b: EventItem) => number> = {
  'date-asc': (a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt),
  'date-desc': (a, b) => Date.parse(b.startsAt) - Date.parse(a.startsAt),
  name: (a, b) => a.name.localeCompare(b.name),
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
};

/** Filters then sorts a copy of the list for the administrator table. */
export function queryEvents(events: EventItem[], { search, category, status, sort }: EventQuery): EventItem[] {
  const q = search.trim().toLowerCase();
  return events
    .filter((e) => !category || e.category === category)
    .filter((e) => !status || eventStatus(e).label === status)
    .filter((e) => !q || `${e.name} ${e.code} ${e.venue}`.toLowerCase().includes(q))
    .sort((a, b) => compare[sort](a, b) || a.id - b.id);
}

export function paginate<T>(rows: T[], page: number, size: number) {
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const current = Math.min(Math.max(1, page), pages);
  const start = (current - 1) * size;
  return {
    rows: rows.slice(start, start + size),
    page: current,
    pages,
    total: rows.length,
    from: rows.length ? start + 1 : 0,
    to: Math.min(start + size, rows.length),
  };
}
