import { randomUUID } from 'node:crypto';
import type { NewUser, User } from '../../src/domain/user';
import type { UserRepository } from '../../src/repositories/userRepository';
import type { PasswordHasher } from '../../src/services/passwordHasher';
import type { AuthTokenPayload, TokenService } from '../../src/services/tokenService';
import { UnauthorizedError } from '../../src/errors/httpErrors';

/** Stores users in a Map so service logic can be tested without a database. */
export class InMemoryUserRepository implements UserRepository {
  readonly users = new Map<string, User>();

  async findByEmail(email: string): Promise<User | null> {
    return [...this.users.values()].find((user) => user.email === email) ?? null;
  }

  async findById(id: string): Promise<User | null> {
    return this.users.get(id) ?? null;
  }

  async create(data: NewUser): Promise<User> {
    const user: User = { id: randomUUID(), role: 'USER', createdAt: new Date(), ...data };
    this.users.set(user.id, user);
    return user;
  }
}

/** Reversible "hash" that makes it obvious in assertions whether a password was hashed. */
export class FakePasswordHasher implements PasswordHasher {
  async hash(plain: string): Promise<string> {
    return `hashed:${plain}`;
  }

  async compare(plain: string, hash: string): Promise<boolean> {
    return hash === `hashed:${plain}`;
  }
}

/** Encodes the payload as plain JSON so tests can inspect what would be in the token. */
export class FakeTokenService implements TokenService {
  sign(payload: AuthTokenPayload): string {
    return `token:${JSON.stringify(payload)}`;
  }

  verify(token: string): AuthTokenPayload {
    if (!token.startsWith('token:')) throw new UnauthorizedError('Invalid or expired token');
    return JSON.parse(token.slice('token:'.length)) as AuthTokenPayload;
  }
}
