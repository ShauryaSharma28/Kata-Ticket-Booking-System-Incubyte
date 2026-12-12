import { EventService } from '../../src/services/eventService';
import { ConflictError, ValidationError } from '../../src/errors/httpErrors';
import { NOW, sampleNewEvent } from '../helpers/eventFixtures';
import { fixedClock, InMemoryEventRepository } from '../helpers/fakes';


describe('EventService.create', () => {
  let events: InMemoryEventRepository;
  let eventService: EventService;

  beforeEach(() => {
    events = new InMemoryEventRepository();
    eventService = new EventService(events, fixedClock(NOW));
  });

  const concert = sampleNewEvent({ code: 'rock-2027' });

  it('creates the event and stores the code trimmed and upper-cased', async () => {
    const event = await eventService.create({ ...concert, code: '  rock-2027 ' });

    expect(event).toEqual({ ...concert, id: expect.any(String), code: 'ROCK-2027', imageUrl: null });
    expect(events.events.size).toBe(1);
  });

  it('rejects a code that is already used, ignoring case', async () => {
    await eventService.create(concert);

    await expect(eventService.create({ ...concert, code: 'ROCK-2027', name: 'Other' })).rejects.toThrow(
      new ConflictError('An event with code ROCK-2027 already exists'),
    );
    expect(events.events.size).toBe(1);
  });

  it.each([
    ['in the past', new Date('2026-12-31T10:00:00Z')],
    ['exactly now', NOW],
  ])('rejects an event dated %s', async (_case, dateTime) => {
    await expect(eventService.create({ ...concert, dateTime })).rejects.toThrow(
      new ValidationError('Event date and time must be in the future'),
    );
    expect(events.events.size).toBe(0);
  });
});
