import { AuthService } from '../../src/services/authService';
import { UnauthorizedError } from '../../src/errors/httpErrors';
import { FakePasswordHasher, FakeTokenService, InMemoryUserRepository } from '../helpers/fakes';

describe('AuthService.login', () => {
  let authService: AuthService;

  beforeEach(async () => {
    authService = new AuthService(
      new InMemoryUserRepository(),
      new FakePasswordHasher(),
      new FakeTokenService(),
    );
    await authService.register({ name: 'Asha Rao', email: 'asha@example.com', password: 'secret123' });
  });

  it('returns the public profile and a token for correct credentials', async () => {
    const result = await authService.login({ email: 'asha@example.com', password: 'secret123' });

    expect(result.user).toMatchObject({ email: 'asha@example.com', role: 'USER' });
    expect(result.user).not.toHaveProperty('passwordHash');
    expect(result.token).toBe(`token:${JSON.stringify({ userId: result.user.id, role: 'USER' })}`);
  });

  it('matches the email regardless of case and surrounding spaces', async () => {
    const result = await authService.login({ email: ' ASHA@example.com ', password: 'secret123' });

    expect(result.user.email).toBe('asha@example.com');
  });

  it('rejects a wrong password', async () => {
    await expect(
      authService.login({ email: 'asha@example.com', password: 'wrong-password' }),
    ).rejects.toThrow(new UnauthorizedError('Invalid email or password'));
  });

  it('rejects an unknown email with the same message, so attackers cannot probe for accounts', async () => {
    await expect(
      authService.login({ email: 'nobody@example.com', password: 'secret123' }),
    ).rejects.toThrow(new UnauthorizedError('Invalid email or password'));
  });
});
