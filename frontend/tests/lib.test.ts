import { describe, expect, it } from 'vitest';
import { bookingRef, eventDateTime, money } from '../src/lib/format';
import { toZonedParts, zonedToUtc } from '../src/lib/time';

describe('venue time conversion', () => {
  it.each([
    ['2027-01-15', '19:30', 'America/Los_Angeles', '2027-01-16T03:30:00.000Z'],
    ['2027-07-15', '19:30', 'America/Los_Angeles', '2027-07-16T02:30:00.000Z'],
    ['2027-01-15', '09:00', 'Asia/Kolkata', '2027-01-15T03:30:00.000Z'],
    ['2027-01-15', '00:00', 'UTC', '2027-01-15T00:00:00.000Z'],
  ])('reads %s %s in %s', (date, time, zone, utc) => {
    expect(zonedToUtc(date, time, zone)).toBe(utc);
    expect(toZonedParts(utc, zone)).toEqual({ date, time });
  });
});

describe('formatting', () => {
  it('shows the event time at the venue with its zone', () => {
    expect(eventDateTime('2027-01-16T03:30:00.000Z', 'America/Los_Angeles')).toBe('Fri, Jan 15, 2027 · 7:30 PM PST');
  });

  it('formats money and booking references', () => {
    expect(money(144.3)).toBe('$144.30');
    expect(bookingRef(42)).toBe('EVL-00042');
  });
});
