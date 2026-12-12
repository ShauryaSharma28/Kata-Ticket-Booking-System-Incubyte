import type { Event as EventRow, PrismaClient } from '@prisma/client';
import type { Event, EventSearchCriteria, EventUpdate, NewEvent } from '../domain/event';
import type { EventRepository } from './eventRepository';

/** Converts a database row (Decimal price, timestamps) into the domain Event. */
function toEvent(row: EventRow): Event {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    venue: row.venue,
    category: row.category,
    dateTime: row.dateTime,
    ticketPrice: row.ticketPrice.toNumber(),
    seatsAvailable: row.seatsAvailable,
    imageUrl: row.imageUrl,
  };
}

export class PrismaEventRepository implements EventRepository {
  constructor(private readonly db: PrismaClient) {}

  async create(data: NewEvent): Promise<Event> {
    return toEvent(await this.db.event.create({ data }));
  }

  async findById(id: string): Promise<Event | null> {
    const row = await this.db.event.findUnique({ where: { id } });
    return row ? toEvent(row) : null;
  }

  async findByCode(code: string): Promise<Event | null> {
    const row = await this.db.event.findUnique({ where: { code } });
    return row ? toEvent(row) : null;
  }

  async listUpcoming(now: Date): Promise<Event[]> {
    const rows = await this.db.event.findMany({ where: { dateTime: { gt: now } }, orderBy: { dateTime: 'asc' } });
    return rows.map(toEvent);
  }

  async search(criteria: EventSearchCriteria): Promise<Event[]> {
    const { name, venue, category, from, to, minPrice, maxPrice, startingAfter } = criteria;
    const hasPriceFilter = minPrice !== undefined || maxPrice !== undefined;

    const rows = await this.db.event.findMany({
      where: {
        dateTime: { gt: startingAfter, gte: from, lte: to },
        ...(name && { name: { contains: name, mode: 'insensitive' } }),
        ...(venue && { venue: { contains: venue, mode: 'insensitive' } }),
        ...(category && { category }),
        ...(hasPriceFilter && { ticketPrice: { gte: minPrice, lte: maxPrice } }),
      },
      orderBy: { dateTime: 'asc' },
    });
    return rows.map(toEvent);
  }

  async update(id: string, data: EventUpdate): Promise<Event> {
    return toEvent(await this.db.event.update({ where: { id }, data }));
  }

  async delete(id: string): Promise<void> {
    await this.db.event.delete({ where: { id } });
  }

  async hasBookings(id: string): Promise<boolean> {
    return (await this.db.booking.count({ where: { eventId: id } })) > 0;
  }

  /**
   * A single "SET seatsAvailable = seatsAvailable + n" statement, so concurrent
   * additions cannot overwrite each other (no read-modify-write in application code).
   */
  async addSeats(id: string, seats: number): Promise<Event> {
    return toEvent(await this.db.event.update({ where: { id }, data: { seatsAvailable: { increment: seats } } }));
  }
}
