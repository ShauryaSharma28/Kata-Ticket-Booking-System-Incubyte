import type { Booking, EventItem } from '../api/types';

const DAY_MS = 24 * 60 * 60 * 1000;

/** An ISO date `days` from now (negative = in the past). */
export function daysFromNow(days: number): string {
  return new Date(Date.now() + days * DAY_MS).toISOString();
}

export function makeEvent(overrides: Partial<EventItem> = {}): EventItem {
  return {
    id: 'e1',
    code: 'NEON-SKYLINE',
    name: 'Neon Skyline Live',
    venue: 'Aurora Arena',
    category: 'concert',
    dateTime: daysFromNow(10),
    ticketPrice: 2499,
    seatsAvailable: 420,
    imageUrl: 'https://images.unsplash.com/photo-1?w=1200',
    ...overrides,
  };
}

export function makeBooking(overrides: Partial<Booking> = {}): Booking {
  const event = makeEvent();
  return {
    id: '7f3c9a1e-1111-2222-3333-444455556666',
    userId: 'u1',
    eventId: event.id,
    tickets: 2,
    unitPrice: 2499,
    totalPrice: 4998,
    status: 'confirmed',
    bookedAt: new Date().toISOString(),
    cancelledAt: null,
    event: { id: event.id, code: event.code, name: event.name, venue: event.venue, category: event.category, dateTime: event.dateTime, imageUrl: event.imageUrl },
    ...overrides,
  };
}

/** A booking for an event with the given name and start time. */
export function bookingFor(name: string, dateTime: string, overrides: Partial<Booking> = {}): Booking {
  const base = makeBooking(overrides);
  return { ...base, event: { ...base.event, name, dateTime } };
}
