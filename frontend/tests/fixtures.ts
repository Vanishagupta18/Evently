import type { Booking, EventItem } from '../src/api/types';

export const event = (overrides: Partial<EventItem> = {}): EventItem => ({
  id: 1,
  code: 'EVT-1042',
  name: 'Candlelight String Quartet',
  venue: 'St. Jude Conservatory, Portland',
  category: 'Music & Live Arts',
  description: '',
  imageUrl: null,
  startsAt: '2099-02-21T03:30:00.000Z',
  timezone: 'America/Los_Angeles',
  price: 48,
  capacity: 120,
  seatsAvailable: 18,
  isDeleted: false,
  ...overrides,
});

export const booking = (overrides: Partial<Booking> = {}): Booking => ({
  id: 7,
  tickets: 2,
  totalPrice: 96,
  status: 'CONFIRMED',
  bookedAt: '2026-12-01T10:00:00.000Z',
  canCancel: true,
  event: event(),
  ...overrides,
});
