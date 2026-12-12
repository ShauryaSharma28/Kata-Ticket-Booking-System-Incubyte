import { EventService } from '../../src/services/eventService';
import { ConflictError, NotFoundError, ValidationError } from '../../src/errors/httpErrors';
import { BookingService } from '../../src/services/bookingService';
import { NOW, sampleNewEvent } from '../helpers/eventFixtures';
import { fixedClock, InMemoryBookingRepository, InMemoryEventRepository } from '../helpers/fakes';

const base = sampleNewEvent();

describe('EventService.update', () => {
  let events: InMemoryEventRepository;
  let eventService: EventService;
  let eventId: string;

  beforeEach(async () => {
    events = new InMemoryEventRepository();
    eventService = new EventService(events, fixedClock(NOW));
    eventId = (await events.create(base)).id;
  });

  it('changes only the given fields', async () => {
    const updated = await eventService.update(eventId, { name: 'Rock Night Reloaded', ticketPrice: 59 });

    expect(updated).toEqual({ ...base, id: eventId, name: 'Rock Night Reloaded', ticketPrice: 59, imageUrl: null });
  });

  it('allows an event to keep its own code', async () => {
    await expect(eventService.update(eventId, { code: 'rock-2027' })).resolves.toMatchObject({ code: 'ROCK-2027' });
  });

  it("rejects a code that belongs to another event, so codes stay unique", async () => {
    await events.create({ ...base, code: 'JAZZ-2027' });

    await expect(eventService.update(eventId, { code: 'jazz-2027' })).rejects.toThrow(
      new ConflictError('An event with code JAZZ-2027 already exists'),
    );
    expect((await events.findById(eventId))?.code).toBe('ROCK-2027');
  });

  it('rejects moving the event into the past', async () => {
    await expect(eventService.update(eventId, { dateTime: new Date('2026-06-01T00:00:00Z') })).rejects.toThrow(
      new ValidationError('Event date and time must be in the future'),
    );
  });

  it('throws NotFoundError for an unknown event', async () => {
    await expect(eventService.update('missing', { name: 'x' })).rejects.toThrow(new NotFoundError('Event not found'));
  });
});

describe('EventService.delete', () => {
  it('removes the event', async () => {
    const events = new InMemoryEventRepository();
    const eventService = new EventService(events, fixedClock(NOW));
    const { id } = await events.create(base);

    await eventService.delete(id);

    expect(events.events.size).toBe(0);
  });

  it('throws NotFoundError for an unknown event', async () => {
    const eventService = new EventService(new InMemoryEventRepository(), fixedClock(NOW));

    await expect(eventService.delete('missing')).rejects.toThrow(new NotFoundError('Event not found'));
  });

  it('refuses to delete an event that has bookings, to preserve booking history', async () => {
    const events = new InMemoryEventRepository();
    const eventService = new EventService(events, fixedClock(NOW));
    const { id } = await events.create(base);
    await new BookingService(new InMemoryBookingRepository(events), events, fixedClock(NOW)).book('alice', id, 1);

    await expect(eventService.delete(id)).rejects.toThrow(
      new ConflictError('Cannot delete an event that has bookings'),
    );
    expect(events.events.has(id)).toBe(true);
  });
});
