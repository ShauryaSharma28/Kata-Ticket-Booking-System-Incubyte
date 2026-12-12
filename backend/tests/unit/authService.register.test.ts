import { AuthService } from '../../src/services/authService';
import { ConflictError } from '../../src/errors/httpErrors';
import { FakePasswordHasher, FakeTokenService, InMemoryUserRepository } from '../helpers/fakes';

describe('AuthService.register', () => {
  let users: InMemoryUserRepository;
  let authService: AuthService;

  beforeEach(() => {
    users = new InMemoryUserRepository();
    authService = new AuthService(users, new FakePasswordHasher(), new FakeTokenService());
  });

  const validInput = { name: 'Asha Rao', email: 'asha@example.com', password: 'secret123' };

  it('creates a regular USER and returns their public profile with a token', async () => {
    const result = await authService.register(validInput);

    expect(result.user).toEqual({
      id: expect.any(String),
      name: 'Asha Rao',
      email: 'asha@example.com',
      role: 'USER',
    });
    expect(result.token).toBe(`token:${JSON.stringify({ userId: result.user.id, role: 'USER' })}`);
  });

  it('never exposes the password hash in the result', async () => {
    const result = await authService.register(validInput);

    expect(result.user).not.toHaveProperty('passwordHash');
    expect(result.user).not.toHaveProperty('password');
  });

  it('stores a hash of the password, never the plain text', async () => {
    const { user } = await authService.register(validInput);

    expect(users.users.get(user.id)?.passwordHash).toBe('hashed:secret123');
  });

  it('normalises the email to trimmed lower case', async () => {
    const result = await authService.register({ ...validInput, email: '  Asha@Example.COM ' });

    expect(result.user.email).toBe('asha@example.com');
  });

  it('rejects an email that is already registered, ignoring case', async () => {
    await authService.register(validInput);

    await expect(
      authService.register({ ...validInput, email: 'ASHA@example.com' }),
    ).rejects.toThrow(new ConflictError('An account with this email already exists'));
    expect(users.users.size).toBe(1);
  });
});
