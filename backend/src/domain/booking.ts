import type { Event } from './event';

export type BookingStatus = 'confirmed' | 'cancelled';

/** The event details shown alongside a booking. */
export type EventSummary = Pick<Event, 'id' | 'code' | 'name' | 'venue' | 'category' | 'dateTime' | 'imageUrl'>;

export interface Booking {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  /** Ticket price when the booking was made (snapshot). */
  unitPrice: number;
  totalPrice: number;
  status: BookingStatus;
  bookedAt: Date;
  cancelledAt: Date | null;
}

export interface BookingWithEvent extends Booking {
  event: EventSummary;
}

export type NewBooking = Pick<Booking, 'userId' | 'eventId' | 'tickets' | 'unitPrice' | 'totalPrice'>;

/**
 * unitPrice x tickets, computed in whole cents so the result is exact
 * (0.1 x 3 is 0.3, not 0.30000000000000004).
 */
export function calculateTotalPrice(unitPrice: number, tickets: number): number {
  return (Math.round(unitPrice * 100) * tickets) / 100;
}
