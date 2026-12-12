import { prisma } from '../../src/lib/prisma';

/** Empties every table so each test starts from a known, clean state. */
export async function resetDatabase(): Promise<void> {
  await prisma.$executeRawUnsafe('TRUNCATE TABLE "Booking", "Event", "User" RESTART IDENTITY CASCADE');
}

export async function disconnectDatabase(): Promise<void> {
  await prisma.$disconnect();
}
