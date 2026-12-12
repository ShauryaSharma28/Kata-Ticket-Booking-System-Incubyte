import { BookingService } from '../../src/services/bookingService';
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from '../../src/errors/httpErrors';
import { NOW, sampleNewEvent } from '../helpers/eventFixtures';
import { fixedClock, InMemoryBookingRepository, InMemoryEventRepository } from '../helpers/fakes';

describe('BookingService.cancel', () => {
  let events: InMemoryEventRepository;
  let bookings: InMemoryBookingRepository;
  let bookingService: BookingService;
  let eventId: string;
  let bookingId: string;

  const seatsLeft = async () => (await events.findById(eventId))!.seatsAvailable;

  beforeEach(async () => {
    events = new InMemoryEventRepository();
    bookings = new InMemoryBookingRepository(events);
    bookingService = new BookingService(bookings, events, fixedClock(NOW));
    eventId = (await events.create(sampleNewEvent({ seatsAvailable: 10 }))).id;
    bookingId = (await bookingService.book('alice', eventId, 4)).id;
  });

  it('marks the booking cancelled, records when, and returns the tickets to the event', async () => {
    const cancelled = await bookingService.cancel('alice', bookingId);

    expect(cancelled).toMatchObject({ id: bookingId, status: 'cancelled', cancelledAt: NOW });
    expect(await seatsLeft()).toBe(10);
  });

  it('keeps the booking record after cancelling', async () => {
    await bookingService.cancel('alice', bookingId);

    expect(bookings.bookings.get(bookingId)).toMatchObject({ status: 'cancelled', tickets: 4 });
  });

  it("forbids cancelling someone else's booking", async () => {
    await expect(bookingService.cancel('mallory', bookingId)).rejects.toThrow(
      new ForbiddenError('You can only cancel your own bookings'),
    );
    expect(await seatsLeft()).toBe(6);
  });

  it('refuses to cancel the same booking twice', async () => {
    await bookingService.cancel('alice', bookingId);

    await expect(bookingService.cancel('alice', bookingId)).rejects.toThrow(
      new ConflictError('This booking is already cancelled'),
    );
    expect(await seatsLeft()).toBe(10);
  });

  it('refuses to cancel once the event has started', async () => {
    const afterStart = new Date('2027-03-15T20:00:00Z');
    const later = new BookingService(bookings, events, fixedClock(afterStart));

    await expect(later.cancel('alice', bookingId)).rejects.toThrow(
      new ValidationError('Cannot cancel a booking after the event has started'),
    );
    expect(await seatsLeft()).toBe(6);
  });

  it('throws NotFoundError for an unknown booking', async () => {
    await expect(bookingService.cancel('alice', 'missing')).rejects.toThrow(new NotFoundError('Booking not found'));
  });

  it('reports "already cancelled" when a simultaneous request cancelled it first', async () => {
    vi.spyOn(bookings, 'cancelIfConfirmed').mockResolvedValue(null);

    await expect(bookingService.cancel('alice', bookingId)).rejects.toThrow(
      new ConflictError('This booking is already cancelled'),
    );
  });
});
