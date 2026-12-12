import { EventService } from '../../src/services/eventService';
import { NotFoundError } from '../../src/errors/httpErrors';
import type { NewEvent } from '../../src/domain/event';
import { fixedClock, InMemoryEventRepository } from '../helpers/fakes';

const NOW = new Date('2027-01-01T10:00:00Z');
const at = (iso: string): NewEvent => ({
  code: `E-${iso}`,
  name: 'Show',
  venue: 'Hall',
  category: 'theatre',
  dateTime: new Date(iso),
  ticketPrice: 10,
  seatsAvailable: 5,
});

describe('EventService reading events', () => {
  let events: InMemoryEventRepository;
  let eventService: EventService;

  beforeEach(() => {
    events = new InMemoryEventRepository();
    eventService = new EventService(events, fixedClock(NOW));
  });

  it('lists only events that have not started yet, soonest first', async () => {
    await events.create(at('2027-02-01T10:00:00Z'));
    await events.create(at('2026-12-01T10:00:00Z'));
    await events.create(at('2027-01-15T10:00:00Z'));

    const upcoming = await eventService.listUpcoming();

    expect(upcoming.map((event) => event.dateTime.toISOString())).toEqual([
      '2027-01-15T10:00:00.000Z',
      '2027-02-01T10:00:00.000Z',
    ]);
  });

  it('returns a single event by id', async () => {
    const created = await events.create(at('2027-02-01T10:00:00Z'));

    await expect(eventService.getById(created.id)).resolves.toEqual(created);
  });

  it('throws NotFoundError for an unknown id', async () => {
    await expect(eventService.getById('missing')).rejects.toThrow(new NotFoundError('Event not found'));
  });
});
