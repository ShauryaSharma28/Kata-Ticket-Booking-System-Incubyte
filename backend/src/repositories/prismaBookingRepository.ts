import type { Booking as BookingRow, Event as EventRow, PrismaClient } from '@prisma/client';
import type { BookingWithEvent, NewBooking } from '../domain/booking';
import type { BookingRepository } from './bookingRepository';

const eventSummary = { id: true, code: true, name: true, venue: true, category: true, dateTime: true, imageUrl: true } as const;

type BookingRowWithEvent = BookingRow & {
  event: Pick<EventRow, 'id' | 'code' | 'name' | 'venue' | 'category' | 'dateTime' | 'imageUrl'>;
};

function toBooking(row: BookingRowWithEvent): BookingWithEvent {
  return {
    id: row.id,
    userId: row.userId,
    eventId: row.eventId,
    tickets: row.tickets,
    unitPrice: row.unitPrice.toNumber(),
    totalPrice: row.totalPrice.toNumber(),
    status: row.status,
    bookedAt: row.bookedAt,
    cancelledAt: row.cancelledAt,
    event: row.event,
  };
}

export class PrismaBookingRepository implements BookingRepository {
  constructor(private readonly db: PrismaClient) {}

  /**
   * The conditional UPDATE ("... WHERE seatsAvailable >= tickets") is the
   * overselling guard: PostgreSQL locks the event row, so when two requests
   * race for the last seats the second one re-checks the condition after the
   * first commits and updates zero rows. Then nothing is written.
   */
  async createIfSeatsAvailable(data: NewBooking): Promise<BookingWithEvent | null> {
    return this.db.$transaction(async (tx) => {
      const { count } = await tx.event.updateMany({
        where: { id: data.eventId, seatsAvailable: { gte: data.tickets } },
        data: { seatsAvailable: { decrement: data.tickets } },
      });
      if (count === 0) {
        return null;
      }

      const row = await tx.booking.create({ data, include: { event: { select: eventSummary } } });
      return toBooking(row);
    });
  }

  async listForUser(userId: string): Promise<BookingWithEvent[]> {
    const rows = await this.db.booking.findMany({
      where: { userId },
      include: { event: { select: eventSummary } },
      orderBy: { bookedAt: 'desc' },
    });
    return rows.map(toBooking);
  }

  async findById(id: string): Promise<BookingWithEvent | null> {
    const row = await this.db.booking.findUnique({ where: { id }, include: { event: { select: eventSummary } } });
    return row ? toBooking(row) : null;
  }

  /**
   * The status check is part of the UPDATE ("... WHERE status = 'confirmed'"),
   * so of two simultaneous cancels only one changes a row and returns seats.
   */
  async cancelIfConfirmed(id: string, cancelledAt: Date): Promise<BookingWithEvent | null> {
    return this.db.$transaction(async (tx) => {
      const { count } = await tx.booking.updateMany({
        where: { id, status: 'confirmed' },
        data: { status: 'cancelled', cancelledAt },
      });
      if (count === 0) {
        return null;
      }

      const row = await tx.booking.findUniqueOrThrow({ where: { id }, include: { event: { select: eventSummary } } });
      await tx.event.update({ where: { id: row.eventId }, data: { seatsAvailable: { increment: row.tickets } } });
      return toBooking(row);
    });
  }
}
