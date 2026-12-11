export function isTimeZone(value: string): boolean {
  if (!/^[A-Za-z]/.test(value)) return false; // Reject bare offsets such as "+05:30".
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

/** The calendar date (YYYY-MM-DD) shown on a wall clock in the given zone. */
export function localDate(instant: Date, timeZone: string): string {
  // The en-CA locale formats dates as YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(instant);
}
