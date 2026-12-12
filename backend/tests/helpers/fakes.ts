import { randomUUID } from 'node:crypto';
import type { NewUser, User } from '../../src/domain/user';
import type { UserRepository } from '../../src/repositories/userRepository';
import type { PasswordHasher } from '../../src/services/passwordHasher';
import type { AuthTokenPayload, TokenService } from '../../src/services/tokenService';
import { UnauthorizedError } from '../../src/errors/httpErrors';
import type { Event, EventSearchCriteria, EventUpdate, NewEvent } from '../../src/domain/event';
import type { EventRepository } from '../../src/repositories/eventRepository';
import type { Clock } from '../../src/services/clock';
import type { BookingWithEvent, NewBooking } from '../../src/domain/booking';
import type { BookingRepository } from '../../src/repositories/bookingRepository';

/** Stores users in a Map so service logic can be tested without a database. */
export class InMemoryUserRepository implements UserRepository {
  readonly users = new Map<string, User>();

  async findByEmail(email: string): Promise<User | null> {
    return [...this.users.values()].find((user) => user.email === email) ?? null;
  }

  async findById(id: string): Promise<User | null> {
    return this.users.get(id) ?? null;
  }

  async create(data: NewUser): Promise<User> {
    const user: User = { id: randomUUID(), role: 'USER', createdAt: new Date(), ...data };
    this.users.set(user.id, user);
    return user;
  }
}

/** Reversible "hash" that makes it obvious in assertions whether a password was hashed. */
export class FakePasswordHasher implements PasswordHasher {
  async hash(plain: string): Promise<string> {
    return `hashed:${plain}`;
  }

  async compare(plain: string, hash: string): Promise<boolean> {
    return hash === `hashed:${plain}`;
  }
}

/** Encodes the payload as plain JSON so tests can inspect what would be in the token. */
export class FakeTokenService implements TokenService {
  sign(payload: AuthTokenPayload): string {
    return `token:${JSON.stringify(payload)}`;
  }

  verify(token: string): AuthTokenPayload {
    if (!token.startsWith('token:')) throw new UnauthorizedError('Invalid or expired token');
    return JSON.parse(token.slice('token:'.length)) as AuthTokenPayload;
  }
}

/** Stores events in a Map. Search filtering is tested against the real database instead. */
export class InMemoryEventRepository implements EventRepository {
  readonly events = new Map<string, Event>();
  /** Ids of events that have at least one booking (filled by InMemoryBookingRepository). */
  readonly eventsWithBookings = new Set<string>();

  async create(data: NewEvent): Promise<Event> {
    const event: Event = { id: randomUUID(), ...data, imageUrl: data.imageUrl ?? null };
    this.events.set(event.id, event);
    return event;
  }

  async findById(id: string): Promise<Event | null> {
    return this.events.get(id) ?? null;
  }

  async findByCode(code: string): Promise<Event | null> {
    return [...this.events.values()].find((event) => event.code === code) ?? null;
  }

  async listUpcoming(now: Date): Promise<Event[]> {
    return [...this.events.values()]
      .filter((event) => event.dateTime > now)
      .sort((a, b) => a.dateTime.getTime() - b.dateTime.getTime());
  }

  async search(criteria: EventSearchCriteria): Promise<Event[]> {
    return this.listUpcoming(criteria.startingAfter);
  }

  async update(id: string, data: EventUpdate): Promise<Event> {
    const updated = { ...this.events.get(id)!, ...data };
    this.events.set(id, updated);
    return updated;
  }

  async delete(id: string): Promise<void> {
    this.events.delete(id);
  }

  async hasBookings(id: string): Promise<boolean> {
    return this.eventsWithBookings.has(id);
  }

  async addSeats(id: string, seats: number): Promise<Event> {
    const event = this.events.get(id)!;
    const updated = { ...event, seatsAvailable: event.seatsAvailable + seats };
    this.events.set(id, updated);
    return updated;
  }
}

/** A clock frozen at one moment, so date rules are tested deterministically. */
export function fixedClock(now: Date): Clock {
  return { now: () => now };
}

/**
 * Keeps bookings in a Map and mimics the atomic "only if enough seats" rule
 * of the real repository against an InMemoryEventRepository.
 */
export class InMemoryBookingRepository implements BookingRepository {
  readonly bookings = new Map<string, BookingWithEvent>();

  constructor(private readonly events: InMemoryEventRepository) {}

  async createIfSeatsAvailable(data: NewBooking): Promise<BookingWithEvent | null> {
    const event = this.events.events.get(data.eventId);
    if (!event || event.seatsAvailable < data.tickets) return null;

    this.events.events.set(event.id, { ...event, seatsAvailable: event.seatsAvailable - data.tickets });
    const { id, code, name, venue, category, dateTime, imageUrl } = event;
    const booking: BookingWithEvent = {
      id: randomUUID(),
      ...data,
      status: 'confirmed',
      bookedAt: new Date(),
      cancelledAt: null,
      event: { id, code, name, venue, category, dateTime, imageUrl },
    };
    this.bookings.set(booking.id, booking);
    this.events.eventsWithBookings.add(event.id);
    return booking;
  }

  async listForUser(userId: string): Promise<BookingWithEvent[]> {
    return [...this.bookings.values()]
      .filter((booking) => booking.userId === userId)
      .sort((a, b) => b.bookedAt.getTime() - a.bookedAt.getTime());
  }

  async findById(id: string): Promise<BookingWithEvent | null> {
    return this.bookings.get(id) ?? null;
  }

  async cancelIfConfirmed(id: string, cancelledAt: Date): Promise<BookingWithEvent | null> {
    const booking = this.bookings.get(id);
    if (!booking || booking.status !== 'confirmed') return null;

    const cancelled: BookingWithEvent = { ...booking, status: 'cancelled', cancelledAt };
    this.bookings.set(id, cancelled);
    await this.events.addSeats(booking.eventId, booking.tickets);
    return cancelled;
  }
}
