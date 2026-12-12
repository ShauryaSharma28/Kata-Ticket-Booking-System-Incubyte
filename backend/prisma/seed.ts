import 'dotenv/config';
import { prisma } from '../src/lib/prisma';
import { PrismaUserRepository } from '../src/repositories/prismaUserRepository';
import { BcryptPasswordHasher } from '../src/services/bcryptPasswordHasher';
import { ensureAdminUser } from '../src/services/seedAdmin';

/** Creates the admin account described by ADMIN_* in .env. Run with `npm run db:seed`. */
async function main(): Promise<void> {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD, BCRYPT_ROUNDS } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in .env before seeding.');
  }

  const { user, created } = await ensureAdminUser(
    new PrismaUserRepository(prisma),
    new BcryptPasswordHasher(Number(BCRYPT_ROUNDS) || 10),
    { name: ADMIN_NAME ?? 'Admin', email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
  );
  console.log(created ? `Created admin ${user.email}` : `Admin ${user.email} already exists`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
