import { BookingService } from '../../src/services/bookingService';
import { ConflictError, NotFoundError, ValidationError } from '../../src/errors/httpErrors';
import { NOW, sampleNewEvent } from '../helpers/eventFixtures';
import { fixedClock, InMemoryBookingRepository, InMemoryEventRepository } from '../helpers/fakes';

describe('BookingService.book', () => {
  let events: InMemoryEventRepository;
  let bookings: InMemoryBookingRepository;
  let bookingService: BookingService;

  beforeEach(() => {
    events = new InMemoryEventRepository();
    bookings = new InMemoryBookingRepository(events);
    bookingService = new BookingService(bookings, events, fixedClock(NOW));
  });

  const seatsLeft = async (id: string) => (await events.findById(id))!.seatsAvailable;

  it('confirms the booking, takes the seats and stores the price snapshot and total', async () => {
    const event = await events.create(sampleNewEvent({ ticketPrice: 49.99, seatsAvailable: 10 }));

    const booking = await bookingService.book('user-1', event.id, 3);

    expect(booking).toMatchObject({
      userId: 'user-1',
      eventId: event.id,
      tickets: 3,
      unitPrice: 49.99,
      totalPrice: 149.97,
      status: 'confirmed',
      cancelledAt: null,
    });
    expect(await seatsLeft(event.id)).toBe(7);
  });

  it('calculates totals exactly, without floating-point drift', async () => {
    const event = await events.create(sampleNewEvent({ ticketPrice: 0.1 }));

    const booking = await bookingService.book('user-1', event.id, 3);

    expect(booking.totalPrice).toBe(0.3);
  });

  it('allows booking every remaining seat', async () => {
    const event = await events.create(sampleNewEvent({ seatsAvailable: 4 }));

    await bookingService.book('user-1', event.id, 4);

    expect(await seatsLeft(event.id)).toBe(0);
  });

  it('rejects more tickets than seats left, leaving seats unchanged', async () => {
    const event = await events.create(sampleNewEvent({ seatsAvailable: 2 }));

    await expect(bookingService.book('user-1', event.id, 3)).rejects.toThrow(
      new ConflictError('Only 2 seats left for this event'),
    );
    expect(await seatsLeft(event.id)).toBe(2);
    expect(bookings.bookings.size).toBe(0);
  });

  it('rejects any booking for a sold-out event', async () => {
    const event = await events.create(sampleNewEvent({ seatsAvailable: 0 }));

    await expect(bookingService.book('user-1', event.id, 1)).rejects.toThrow(
      new ConflictError('This event is sold out'),
    );
  });

  it('rejects booking an event that has already started', async () => {
    const event = await events.create(sampleNewEvent({ dateTime: new Date('2026-12-31T20:00:00Z') }));

    await expect(bookingService.book('user-1', event.id, 1)).rejects.toThrow(
      new ValidationError('Cannot book an event that has already started'),
    );
    expect(await seatsLeft(event.id)).toBe(100);
  });

  it('throws NotFoundError for an unknown event', async () => {
    await expect(bookingService.book('user-1', 'missing', 1)).rejects.toThrow(new NotFoundError('Event not found'));
  });

  it('reports a conflict when another request took the seats between the check and the update', async () => {
    const event = await events.create(sampleNewEvent({ seatsAvailable: 5 }));
    vi.spyOn(bookings, 'createIfSeatsAvailable').mockResolvedValue(null);

    await expect(bookingService.book('user-1', event.id, 2)).rejects.toThrow(
      new ConflictError('Not enough seats left for this event'),
    );
  });
});
