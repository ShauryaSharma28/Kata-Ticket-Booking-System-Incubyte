import { EventService } from '../../src/services/eventService';
import { NotFoundError, ValidationError } from '../../src/errors/httpErrors';
import { NOW, sampleNewEvent } from '../helpers/eventFixtures';
import { fixedClock, InMemoryEventRepository } from '../helpers/fakes';

const base = sampleNewEvent();

describe('EventService.addSeats', () => {
  let events: InMemoryEventRepository;
  let eventService: EventService;

  beforeEach(() => {
    events = new InMemoryEventRepository();
    eventService = new EventService(events, fixedClock(NOW));
  });

  it('increases the seats available by the given amount', async () => {
    const { id } = await events.create(base);

    const updated = await eventService.addSeats(id, 50);

    expect(updated.seatsAvailable).toBe(150);
  });

  it('refuses to add seats to an event that has already started', async () => {
    const { id } = await events.create({ ...base, dateTime: new Date('2026-12-01T00:00:00Z') });

    await expect(eventService.addSeats(id, 10)).rejects.toThrow(
      new ValidationError('Cannot add seats to an event that has already started'),
    );
    expect((await events.findById(id))?.seatsAvailable).toBe(100);
  });

  it('throws NotFoundError for an unknown event', async () => {
    await expect(eventService.addSeats('missing', 10)).rejects.toThrow(new NotFoundError('Event not found'));
  });
});
