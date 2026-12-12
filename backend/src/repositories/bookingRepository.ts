import type { BookingWithEvent, NewBooking } from '../domain/booking';

/** Persistence operations for bookings. Implemented with Prisma; faked in unit tests. */
export interface BookingRepository {
  /**
   * In one transaction: takes the seats only if enough remain, then records
   * the booking. Returns null (and changes nothing) when there are not enough seats.
   */
  createIfSeatsAvailable(data: NewBooking): Promise<BookingWithEvent | null>;

  /** A user's bookings (any status), newest first, with event details. */
  listForUser(userId: string): Promise<BookingWithEvent[]>;
}
