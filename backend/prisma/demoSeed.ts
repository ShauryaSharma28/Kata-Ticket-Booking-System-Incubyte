import 'dotenv/config';
import { prisma } from '../src/lib/prisma';
import { demoEvents } from './demoEvents';

/**
 * Adds fictional demo events (`npm run db:seed:demo`), for development and the public demo.
 * Safe to re-run: events whose code already exists are skipped.
 */
async function main(): Promise<void> {
  if (process.env.DATABASE_URL?.includes('test')) {
    throw new Error('Refusing to load demo data into a test database.');
  }
  const { count } = await prisma.event.createMany({ data: demoEvents(), skipDuplicates: true });
  console.log(`Added ${count} demo events (existing codes skipped).`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
