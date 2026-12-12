const dateFormat = new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const timeFormat = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' });
const monthFormat = new Intl.DateTimeFormat('en-IN', { month: 'short' });

/** "Sat, 19 Dec 2026" in the user's time zone. */
export const formatDate = (iso: string) => dateFormat.format(new Date(iso));

/** "8:00 pm" in the user's time zone. */
export const formatTime = (iso: string) => timeFormat.format(new Date(iso));

/** Month and day for the calendar-style badge on event posters. */
export function dateBadge(iso: string): { month: string; day: string } {
  const date = new Date(iso);
  return { month: monthFormat.format(date).toUpperCase(), day: String(date.getDate()) };
}
