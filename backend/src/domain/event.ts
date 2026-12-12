export const CATEGORIES = ['concert', 'conference', 'sports', 'theatre'] as const;
export type Category = (typeof CATEGORIES)[number];

/** An event as the application sees it. ticketPrice is in currency units with at most 2 decimals. */
export interface Event {
  id: string;
  code: string;
  name: string;
  venue: string;
  category: Category;
  dateTime: Date;
  ticketPrice: number;
  seatsAvailable: number;
  /** Optional https poster image; null when the event has none. */
  imageUrl: string | null;
}

/** Fields needed to create an event; imageUrl may be left out. */
export type NewEvent = Omit<Event, 'id' | 'imageUrl'> & { imageUrl?: string | null };

/**
 * Fields an admin may change with an update. Seats are excluded on purpose:
 * they only change through add-seats, bookings and cancellations, so an edit
 * can never overwrite a seat count that a booking just changed.
 */
export type EventUpdate = Partial<Omit<NewEvent, 'seatsAvailable'>>;

/** Optional filters for search. Only events after startingAfter are returned. */
export interface EventSearchCriteria {
  name?: string;
  venue?: string;
  category?: Category;
  from?: Date;
  to?: Date;
  minPrice?: number;
  maxPrice?: number;
  startingAfter: Date;
}

/** Codes are compared case-insensitively, so they are stored trimmed and upper-case. */
export function normaliseEventCode(code: string): string {
  return code.trim().toUpperCase();
}

/** An event has started once its start time is now or in the past. Bookings rely on this too. */
export function hasStarted(dateTime: Date, now: Date): boolean {
  return dateTime <= now;
}
