import {
  hasStarted,
  normaliseEventCode,
  type Event,
  type EventSearchCriteria,
  type EventUpdate,
  type NewEvent,
} from '../domain/event';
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

  /** Applies a partial update. Seats are not part of EventUpdate; see add-seats. */
  async update(id: string, changes: EventUpdate): Promise<Event> {
    const existing = await this.getById(id);
    const update: EventUpdate = { ...changes };

    if (changes.dateTime) {
      this.assertInFuture(changes.dateTime);
    }
    if (changes.code !== undefined) {
      update.code = normaliseEventCode(changes.code);
      if (update.code !== existing.code) {
        await this.assertCodeAvailable(update.code);
      }
    }

    return this.events.update(id, update);
  }

  /** Events with bookings are kept so users' booking history stays intact. */
  async delete(id: string): Promise<void> {
    await this.getById(id);
    if (await this.events.hasBookings(id)) {
      throw new ConflictError('Cannot delete an event that has bookings');
    }
    await this.events.delete(id);
  }

  async addSeats(id: string, seats: number): Promise<Event> {
    const event = await this.getById(id);
    if (hasStarted(event.dateTime, this.clock.now())) {
      throw new ValidationError('Cannot add seats to an event that has already started');
    }
    return this.events.addSeats(id, seats);
  }

  private assertInFuture(dateTime: Date): void {
    if (hasStarted(dateTime, this.clock.now())) {
      throw new ValidationError('Event date and time must be in the future');
    }
  }

  private async assertCodeAvailable(code: string): Promise<void> {
    if (await this.events.findByCode(code)) {
      throw new ConflictError(`An event with code ${code} already exists`);
    }
  }
}
