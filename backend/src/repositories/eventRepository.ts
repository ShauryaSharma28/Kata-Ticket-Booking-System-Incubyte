import type { Event, EventSearchCriteria, EventUpdate, NewEvent } from '../domain/event';

/** Persistence operations for events. Implemented with Prisma; faked in unit tests. */
export interface EventRepository {
  create(data: NewEvent): Promise<Event>;
  findById(id: string): Promise<Event | null>;
  findByCode(code: string): Promise<Event | null>;
  /** Events after `now`, soonest first. */
  listUpcoming(now: Date): Promise<Event[]>;
  search(criteria: EventSearchCriteria): Promise<Event[]>;
  update(id: string, data: EventUpdate): Promise<Event>;
  delete(id: string): Promise<void>;
  /** True if any booking (confirmed or cancelled) references the event. */
  hasBookings(id: string): Promise<boolean>;
  /** Atomically increases seatsAvailable. */
  addSeats(id: string, seats: number): Promise<Event>;
}
