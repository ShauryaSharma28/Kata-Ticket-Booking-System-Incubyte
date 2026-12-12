import { BookingService } from '../../src/services/bookingService';
import { NOW, sampleNewEvent } from '../helpers/eventFixtures';
import { fixedClock, InMemoryBookingRepository, InMemoryEventRepository } from '../helpers/fakes';

describe('BookingService.listForUser', () => {
  it("returns only the given user's bookings", async () => {
    const events = new InMemoryEventRepository();
    const bookings = new InMemoryBookingRepository(events);
    const bookingService = new BookingService(bookings, events, fixedClock(NOW));
    const event = await events.create(sampleNewEvent());

    await bookingService.book('alice', event.id, 1);
    await bookingService.book('bob', event.id, 2);

    const mine = await bookingService.listForUser('alice');

    expect(mine).toHaveLength(1);
    expect(mine[0]).toMatchObject({ userId: 'alice', tickets: 1 });
  });
});
