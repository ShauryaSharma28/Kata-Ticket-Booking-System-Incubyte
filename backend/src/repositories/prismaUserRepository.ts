import type { PrismaClient } from '@prisma/client';
import type { NewUser, User } from '../domain/user';
import type { UserRepository } from './userRepository';

export class PrismaUserRepository implements UserRepository {
  constructor(private readonly db: PrismaClient) {}

  findByEmail(email: string): Promise<User | null> {
    return this.db.user.findUnique({ where: { email } });
  }

  findById(id: string): Promise<User | null> {
    return this.db.user.findUnique({ where: { id } });
  }

  create(data: NewUser): Promise<User> {
    return this.db.user.create({ data });
  }
}
