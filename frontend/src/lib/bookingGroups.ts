import type { Booking } from '../api/types';

export interface BookingGroups {
  /** Confirmed, event still to come: soonest first. These can be cancelled. */
  upcoming: Booking[];
  /** Confirmed, event has started or finished: most recent first. */
  past: Booking[];
  /** Cancelled, in the order the API returned them (newest booking first). */
  cancelled: Booking[];
}

const startOf = (booking: Booking) => new Date(booking.event.dateTime).getTime();

export function groupBookings(bookings: Booking[], now = new Date()): BookingGroups {
  const groups: BookingGroups = { upcoming: [], past: [], cancelled: [] };
  for (const booking of bookings) {
    if (booking.status === 'cancelled') groups.cancelled.push(booking);
    else if (startOf(booking) > now.getTime()) groups.upcoming.push(booking);
    else groups.past.push(booking);
  }
  groups.upcoming.sort((a, b) => startOf(a) - startOf(b));
  groups.past.sort((a, b) => startOf(b) - startOf(a));
  return groups;
}
