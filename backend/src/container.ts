import { loadConfig } from './config/env';
import { prisma } from './lib/prisma';
import { PrismaUserRepository } from './repositories/prismaUserRepository';
import { AuthService } from './services/authService';
import { BcryptPasswordHasher } from './services/bcryptPasswordHasher';
import { JwtTokenService } from './services/jwtTokenService';
import type { TokenService } from './services/tokenService';

/** Everything the HTTP layer needs, built in one place (the composition root). */
export interface AppDependencies {
  corsOrigin: string | undefined;
  authService: AuthService;
  tokenService: TokenService;
}

export function buildDependencies(): AppDependencies {
  const config = loadConfig();
  const tokenService = new JwtTokenService(config.jwtSecret, config.jwtExpiresIn);
  const authService = new AuthService(
    new PrismaUserRepository(prisma),
    new BcryptPasswordHasher(config.bcryptRounds),
    tokenService,
  );
  return { corsOrigin: config.corsOrigin, authService, tokenService };
}
