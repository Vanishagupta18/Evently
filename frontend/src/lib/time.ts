/** Wall-clock date and time of an instant in a time zone, as form input values. */
export function toZonedParts(iso: string, timeZone: string) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
    })
      .formatToParts(new Date(iso))
      .map((part) => [part.type, part.value]),
  );
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` };
}

/** The UTC instant at which clocks in the zone show the given date and time. */
export function zonedToUtc(date: string, time: string, timeZone: string): string {
  const wall = Date.parse(`${date}T${time}:00Z`);
  const offsetAt = (instant: number) => {
    const local = toZonedParts(new Date(instant).toISOString(), timeZone);
    return Date.parse(`${local.date}T${local.time}:00Z`) - instant;
  };
  // The second pass corrects the offset around daylight saving changes.
  const firstGuess = wall - offsetAt(wall);
  return new Date(wall - offsetAt(firstGuess)).toISOString();
}

export const browserTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

export function timeZoneOptions(current: string): string[] {
  const zones = Intl.supportedValuesOf('timeZone');
  return [...new Set([current, browserTimeZone(), 'UTC', ...zones])];
}
