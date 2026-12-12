import type { NewEvent } from '../../src/domain/event';

/** The fixed "current time" used by unit tests of time-based rules. */
export const NOW = new Date('2027-01-01T10:00:00Z');

/** A valid upcoming event (relative to NOW) for unit tests; override any field. */
export function sampleNewEvent(overrides: Partial<NewEvent> = {}): NewEvent {
  return {
    code: 'ROCK-2027',
    name: 'Rock Night',
    venue: 'Arena One',
    category: 'concert',
    dateTime: new Date('2027-03-15T19:30:00Z'),
    ticketPrice: 49.99,
    seatsAvailable: 100,
    ...overrides,
  };
}
