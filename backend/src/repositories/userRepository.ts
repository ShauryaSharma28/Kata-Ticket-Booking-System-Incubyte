import type { NewUser, User } from '../domain/user';

/** Persistence operations the auth logic needs. Implemented with Prisma in production, faked in unit tests. */
export interface UserRepository {
  findByEmail(email: string): Promise<User | null>;
  findById(id: string): Promise<User | null>;
  create(data: NewUser): Promise<User>;
}
