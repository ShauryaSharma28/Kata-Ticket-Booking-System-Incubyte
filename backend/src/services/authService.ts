import { normaliseEmail, toPublicUser, type PublicUser } from '../domain/user';
import { ConflictError, UnauthorizedError } from '../errors/httpErrors';
import type { UserRepository } from '../repositories/userRepository';
import type { PasswordHasher } from './passwordHasher';
import type { TokenService } from './tokenService';

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthResult {
  user: PublicUser;
  token: string;
}

/**
 * Registration and login rules. Depends only on interfaces, so it can be
 * unit-tested with fakes and is unaware of HTTP, Prisma, bcrypt or JWT.
 */
export class AuthService {
  constructor(
    private readonly users: UserRepository,
    private readonly hasher: PasswordHasher,
    private readonly tokens: TokenService,
  ) {}

  /** Creates a regular USER account. Admin accounts are never created through here. */
  async register(input: RegisterInput): Promise<AuthResult> {
    const email = normaliseEmail(input.email);

    if (await this.users.findByEmail(email)) {
      throw new ConflictError('An account with this email already exists');
    }

    const passwordHash = await this.hasher.hash(input.password);
    const user = await this.users.create({ name: input.name.trim(), email, passwordHash, role: 'USER' });

    return this.issueToken(toPublicUser(user));
  }

  /**
   * Checks credentials. A wrong password and an unknown email give the same
   * error so the response never reveals which emails have accounts.
   */
  async login(input: LoginInput): Promise<AuthResult> {
    const user = await this.users.findByEmail(normaliseEmail(input.email));
    const passwordMatches = user !== null && (await this.hasher.compare(input.password, user.passwordHash));

    if (!user || !passwordMatches) {
      throw new UnauthorizedError('Invalid email or password');
    }

    return this.issueToken(toPublicUser(user));
  }

  private issueToken(user: PublicUser): AuthResult {
    return { user, token: this.tokens.sign({ userId: user.id, role: user.role }) };
  }
}
