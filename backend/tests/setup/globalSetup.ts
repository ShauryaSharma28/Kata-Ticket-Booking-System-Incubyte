import { execSync } from 'node:child_process';
import { config } from 'dotenv';

/**
 * Runs once before the whole test suite: applies every Prisma migration
 * to the test database so its schema always matches the code.
 */
export default function setup(): void {
  const { parsed } = config({ path: '.env.test', quiet: true });
  if (!parsed?.DATABASE_URL?.includes('test')) {
    throw new Error('Refusing to run tests: .env.test must point at a *test* database.');
  }
  execSync('npx prisma migrate deploy', {
    stdio: 'ignore',
    env: { ...process.env, DATABASE_URL: parsed.DATABASE_URL },
  });
}
