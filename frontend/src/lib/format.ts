const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
export const money = (value: number) => currency.format(value);

export const bookingRef = (id: number) => `EVL-${String(id).padStart(5, '0')}`;

const part = (iso: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-US', options).format(new Date(iso));

/** Event times are always shown as they are at the venue. */
export function eventDateTime(iso: string, timeZone: string, { year = true } = {}) {
  const date = part(iso, { timeZone, weekday: 'short', month: 'short', day: 'numeric', ...(year && { year: 'numeric' }) });
  const time = part(iso, { timeZone, hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
  return `${date} · ${time}`;
}

export const eventDate = (iso: string, timeZone: string) => part(iso, { timeZone, month: 'short', day: 'numeric', year: 'numeric' });

/** Booking timestamps are shown in the reader's own zone. */
export const shortDate = (iso: string) => part(iso, { month: 'short', day: '2-digit', year: 'numeric' });

export const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

export const initials = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0]!.toUpperCase()).join('');
