import { ensureAdminUser } from '../../src/services/seedAdmin';
import { FakePasswordHasher, InMemoryUserRepository } from '../helpers/fakes';

describe('ensureAdminUser', () => {
  const admin = { name: 'Admin', email: ' Admin@EventBooking.local ', password: 'Admin@12345' };

  it('creates an ADMIN account with a hashed password when none exists', async () => {
    const users = new InMemoryUserRepository();

    const result = await ensureAdminUser(users, new FakePasswordHasher(), admin);

    expect(result.created).toBe(true);
    const stored = await users.findByEmail('admin@eventbooking.local');
    expect(stored).toMatchObject({ role: 'ADMIN', passwordHash: 'hashed:Admin@12345' });
  });

  it('is safe to run twice: the second run creates nothing', async () => {
    const users = new InMemoryUserRepository();
    await ensureAdminUser(users, new FakePasswordHasher(), admin);

    const second = await ensureAdminUser(users, new FakePasswordHasher(), admin);

    expect(second.created).toBe(false);
    expect(users.users.size).toBe(1);
  });
});
