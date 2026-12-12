import { normaliseEventCode, type Event, type EventSearchCriteria, type NewEvent } from '../domain/event';
import { ConflictError, NotFoundError, ValidationError } from '../errors/httpErrors';
import type { EventRepository } from '../repositories/eventRepository';
import type { Clock } from './clock';

/** Business rules for managing events. Knows nothing about HTTP or Prisma. */
export class EventService {
  constructor(
    private readonly events: EventRepository,
    private readonly clock: Clock,
  ) {}

  async create(input: NewEvent): Promise<Event> {
    const code = normaliseEventCode(input.code);
    this.assertInFuture(input.dateTime);
    await this.assertCodeAvailable(code);

    return this.events.create({ ...input, code });
  }

  /** Events that have not started yet, soonest first. */
  listUpcoming(): Promise<Event[]> {
    return this.events.listUpcoming(this.clock.now());
  }

  /** Filters upcoming events; past events are never returned. */
  search(filters: Omit<EventSearchCriteria, 'startingAfter'>): Promise<Event[]> {
    return this.events.search({ ...filters, startingAfter: this.clock.now() });
  }

  async getById(id: string): Promise<Event> {
    const event = await this.events.findById(id);
    if (!event) {
      throw new NotFoundError('Event not found');
    }
    return event;
  }

  private assertInFuture(dateTime: Date): void {
    if (dateTime <= this.clock.now()) {
      throw new ValidationError('Event date and time must be in the future');
    }
  }

  private async assertCodeAvailable(code: string): Promise<void> {
    if (await this.events.findByCode(code)) {
      throw new ConflictError(`An event with code ${code} already exists`);
    }
  }
}
