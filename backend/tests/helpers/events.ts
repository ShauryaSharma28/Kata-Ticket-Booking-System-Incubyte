import { randomUUID } from 'node:crypto';
import type { Prisma } from '@prisma/client';
import { prisma } from '../../src/lib/prisma';
import { daysFromNow } from './dates';

/**
 * Inserts an event straight into the test database. Bypasses the API on
 * purpose, so tests can also create events the API would refuse (e.g. past ones).
 */
export function insertEvent(overrides: Partial<Prisma.EventCreateInput> = {}) {
  return prisma.event.create({
    data: {
      code: `EVT-${randomUUID().slice(0, 8).toUpperCase()}`,
      name: 'Sample Event',
      venue: 'Sample Hall',
      category: 'concert',
      dateTime: daysFromNow(10),
      ticketPrice: 25,
      seatsAvailable: 50,
      ...overrides,
    },
  });
}
