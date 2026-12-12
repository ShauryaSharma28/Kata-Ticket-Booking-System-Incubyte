import { normaliseEmail, type User } from '../domain/user';
import type { UserRepository } from '../repositories/userRepository';
import type { PasswordHasher } from './passwordHasher';

export interface AdminDetails {
  name: string;
  email: string;
  password: string;
}

/**
 * Creates the admin account if it does not exist yet. Running it again is
 * harmless, so it can be part of every setup or deploy.
 */
export async function ensureAdminUser(
  users: UserRepository,
  hasher: PasswordHasher,
  details: AdminDetails,
): Promise<{ user: User; created: boolean }> {
  const email = normaliseEmail(details.email);
  const existing = await users.findByEmail(email);
  if (existing) {
    return { user: existing, created: false };
  }

  const user = await users.create({
    name: details.name.trim(),
    email,
    passwordHash: await hasher.hash(details.password),
    role: 'ADMIN',
  });
  return { user, created: true };
}
