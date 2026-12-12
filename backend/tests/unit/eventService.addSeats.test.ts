import { EventService } from '../../src/services/eventService';
import { NotFoundError, ValidationError } from '../../src/errors/httpErrors';
import type { NewEvent } from '../../src/domain/event';
import { fixedClock, InMemoryEventRepository } from '../helpers/fakes';

const NOW = new Date('2027-01-01T10:00:00Z');
const base: NewEvent = {
  code: 'ROCK-2027',
  name: 'Rock Night',
  venue: 'Arena One',
  category: 'concert',
  dateTime: new Date('2027-03-15T19:30:00Z'),
  ticketPrice: 49.99,
  seatsAvailable: 100,
};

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
