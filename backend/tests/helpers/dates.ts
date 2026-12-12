const DAY_MS = 24 * 60 * 60 * 1000;

/** A date the given number of days from now (negative = in the past). */
export function daysFromNow(days: number): Date {
  return new Date(Date.now() + days * DAY_MS);
}
