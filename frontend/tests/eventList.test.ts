import { describe, expect, it } from 'vitest';
import { paginate, queryEvents } from '../src/lib/eventList';
import { event } from './fixtures';

const quartet = event({ id: 1, name: 'Candlelight Quartet', code: 'EVT-1', category: 'Music', price: 48, seatsAvailable: 18, startsAt: '2099-03-01T10:00:00Z' });
const pottery = event({ id: 2, name: 'Pottery Night', code: 'EVT-2', category: 'Craft', price: 20, seatsAvailable: 0, startsAt: '2099-01-01T10:00:00Z' });
const gala = event({ id: 3, name: 'Archive Gala', code: 'GAL-9', category: 'Music', price: 90, seatsAvailable: 4, startsAt: '2099-02-01T10:00:00Z' });
const old = event({ id: 4, name: 'Old Show', code: 'OLD-1', category: 'Theatre', price: 10, seatsAvailable: 50, startsAt: '2020-01-01T10:00:00Z' });
const all = [quartet, pottery, gala, old];
const none = { search: '', category: '', status: '', sort: 'date-asc' } as const;
const ids = (rows: { id: number }[]) => rows.map((r) => r.id);

describe('queryEvents', () => {
  it('sorts by date, earliest first, by default', () => {
    expect(ids(queryEvents(all, none))).toEqual([4, 2, 3, 1]);
  });

  it('searches by name or event code, ignoring case', () => {
    expect(ids(queryEvents(all, { ...none, search: 'pottery' }))).toEqual([2]);
    expect(ids(queryEvents(all, { ...none, search: 'gal-9' }))).toEqual([3]);
    expect(queryEvents(all, { ...none, search: 'nothing' })).toEqual([]);
  });

  it('filters by category and by status', () => {
    expect(ids(queryEvents(all, { ...none, category: 'Music' }))).toEqual([3, 1]);
    expect(ids(queryEvents(all, { ...none, status: 'Sold Out' }))).toEqual([2]);
    expect(ids(queryEvents(all, { ...none, status: 'Low Seats' }))).toEqual([3]);
    expect(ids(queryEvents(all, { ...none, status: 'Started' }))).toEqual([4]);
    expect(ids(queryEvents(all, { ...none, status: 'Open' }))).toEqual([1]);
  });

  it('combines filters', () => {
    expect(ids(queryEvents(all, { ...none, category: 'Music', status: 'Low Seats' }))).toEqual([3]);
  });

  it('sorts by name, price and seats', () => {
    expect(ids(queryEvents(all, { ...none, sort: 'name' }))).toEqual([3, 1, 4, 2]);
    expect(ids(queryEvents(all, { ...none, sort: 'price-asc' }))).toEqual([4, 2, 1, 3]);
    expect(ids(queryEvents(all, { ...none, sort: 'price-desc' }))).toEqual([3, 1, 2, 4]);
    expect(ids(queryEvents(all, { ...none, sort: 'date-desc' }))).toEqual([1, 3, 2, 4]);
  });

  it('does not change the input array', () => {
    const copy = [...all];
    queryEvents(all, { ...none, sort: 'name' });
    expect(all).toEqual(copy);
  });
});

describe('paginate', () => {
  const rows = Array.from({ length: 23 }, (_, i) => ({ id: i + 1 }));

  it('returns one page with its range and page count', () => {
    const page = paginate(rows, 2, 10);
    expect(ids(page.rows)).toEqual([11, 12, 13, 14, 15, 16, 17, 18, 19, 20]);
    expect(page).toMatchObject({ page: 2, pages: 3, from: 11, to: 20, total: 23 });
  });

  it('handles a short last page', () => {
    expect(paginate(rows, 3, 10)).toMatchObject({ from: 21, to: 23 });
  });

  it('clamps an out of range page, for example after filtering', () => {
    expect(paginate(rows, 9, 10).page).toBe(3);
    expect(paginate(rows, 0, 10).page).toBe(1);
  });

  it('reports an empty list as zero', () => {
    expect(paginate([], 1, 10)).toMatchObject({ page: 1, pages: 1, from: 0, to: 0, total: 0, rows: [] });
  });
});
