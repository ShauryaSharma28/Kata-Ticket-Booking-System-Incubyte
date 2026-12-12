import type { EventItem } from '../api/types';

/** At or below this many seats, the UI warns that an event is nearly sold out. */
export const LOW_SEAT_THRESHOLD = 10;

export interface Availability {
  canBook: boolean;
  tone: 'available' | 'low' | 'soldOut' | 'started';
  label: string;
}

/**
 * Whether an event can be booked, mirroring the backend's rules so the UI can
 * explain them up front. The backend still checks everything on every booking.
 */
export function getAvailability(event: Pick<EventItem, 'dateTime' | 'seatsAvailable'>, now = new Date()): Availability {
  const seats = event.seatsAvailable;
  if (new Date(event.dateTime) <= now) return { canBook: false, tone: 'started', label: 'Already started' };
  if (seats === 0) return { canBook: false, tone: 'soldOut', label: 'Sold out' };
  if (seats <= LOW_SEAT_THRESHOLD) return { canBook: true, tone: 'low', label: `Only ${seats} left` };
  return { canBook: true, tone: 'available', label: `${seats} ${seats === 1 ? 'seat' : 'seats'} left` };
}
