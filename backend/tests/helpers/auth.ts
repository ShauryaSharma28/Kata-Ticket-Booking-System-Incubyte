import { randomUUID } from 'node:crypto';
import type { Role } from '../../src/domain/user';
import { prisma } from '../../src/lib/prisma';
import { JwtTokenService } from '../../src/services/jwtTokenService';

/**
 * Creates a user directly in the test database and returns a valid
 * "Authorization" header for them, so tests can focus on the feature under test.
 */
export async function createUserWithToken(role: Role = 'USER') {
  const user = await prisma.user.create({
    data: {
      name: role === 'ADMIN' ? 'Test Admin' : 'Test User',
      email: `${role.toLowerCase()}-${randomUUID()}@example.com`,
      passwordHash: 'not-used-in-these-tests',
      role,
    },
  });
  const token = new JwtTokenService(process.env.JWT_SECRET!, '1h').sign({ userId: user.id, role });
  return { user, authHeader: `Bearer ${token}` };
}
