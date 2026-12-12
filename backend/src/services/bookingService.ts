import { calculateTotalPrice, type BookingWithEvent } from '../domain/booking';
import { hasStarted } from '../domain/event';
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from '../errors/httpErrors';
import type { BookingRepository } from '../repositories/bookingRepository';
import type { EventRepository } from '../repositories/eventRepository';
import type { Clock } from './clock';

/** Business rules for booking and cancelling tickets. */
export class BookingService {
  constructor(
    private readonly bookings: BookingRepository,
    private readonly events: EventRepository,
    private readonly clock: Clock,
  ) {}

  /**
   * Books tickets at the current price. The checks below give clear errors;
   * the repository's atomic update is what actually guarantees no overselling.
   */
  async book(userId: string, eventId: string, tickets: number): Promise<BookingWithEvent> {
    const event = await this.events.findById(eventId);
    if (!event) {
      throw new NotFoundError('Event not found');
    }
    if (hasStarted(event.dateTime, this.clock.now())) {
      throw new ValidationError('Cannot book an event that has already started');
    }
    if (event.seatsAvailable === 0) {
      throw new ConflictError('This event is sold out');
    }
    if (tickets > event.seatsAvailable) {
      const seats = event.seatsAvailable === 1 ? 'seat' : 'seats';
      throw new ConflictError(`Only ${event.seatsAvailable} ${seats} left for this event`);
    }

    const booking = await this.bookings.createIfSeatsAvailable({
      userId,
      eventId,
      tickets,
      unitPrice: event.ticketPrice,
      totalPrice: calculateTotalPrice(event.ticketPrice, tickets),
    });
    if (!booking) {
      // Another request took the seats after our check above.
      throw new ConflictError('Not enough seats left for this event');
    }
    return booking;
  }

  /** All of a user's bookings, confirmed and cancelled, newest first. */
  listForUser(userId: string): Promise<BookingWithEvent[]> {
    return this.bookings.listForUser(userId);
  }

  /** Cancels a confirmed booking of the caller before the event starts, returning its seats. */
  async cancel(userId: string, bookingId: string): Promise<BookingWithEvent> {
    const booking = await this.bookings.findById(bookingId);
    if (!booking) {
      throw new NotFoundError('Booking not found');
    }
    if (booking.userId !== userId) {
      throw new ForbiddenError('You can only cancel your own bookings');
    }
    if (booking.status === 'cancelled') {
      throw new ConflictError('This booking is already cancelled');
    }
    const now = this.clock.now();
    if (hasStarted(booking.event.dateTime, now)) {
      throw new ValidationError('Cannot cancel a booking after the event has started');
    }

    const cancelled = await this.bookings.cancelIfConfirmed(bookingId, now);
    if (!cancelled) {
      // A simultaneous request cancelled it after our check above.
      throw new ConflictError('This booking is already cancelled');
    }
    return cancelled;
  }
}
