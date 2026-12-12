import { EventService } from '../../src/services/eventService';
import { fixedClock, InMemoryEventRepository } from '../helpers/fakes';

describe('EventService.search', () => {
  it('passes the filters to the repository and limits results to events after now', async () => {
    const now = new Date('2027-01-01T10:00:00Z');
    const events = new InMemoryEventRepository();
    const searchSpy = vi.spyOn(events, 'search');

    await new EventService(events, fixedClock(now)).search({ name: 'rock', maxPrice: 100 });

    expect(searchSpy).toHaveBeenCalledWith({ name: 'rock', maxPrice: 100, startingAfter: now });
  });
});
