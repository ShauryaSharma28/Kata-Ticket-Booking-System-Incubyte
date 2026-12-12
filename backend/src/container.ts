import { loadConfig } from './config/env';
import { prisma } from './lib/prisma';
import { PrismaEventRepository } from './repositories/prismaEventRepository';
import { PrismaUserRepository } from './repositories/prismaUserRepository';
import { AuthService } from './services/authService';
import { BcryptPasswordHasher } from './services/bcryptPasswordHasher';
import { systemClock } from './services/clock';
import { EventService } from './services/eventService';
import { JwtTokenService } from './services/jwtTokenService';
import type { TokenService } from './services/tokenService';

/** Everything the HTTP layer needs, built in one place (the composition root). */
export interface AppDependencies {
  corsOrigin: string | undefined;
  authService: AuthService;
  eventService: EventService;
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
  const eventService = new EventService(new PrismaEventRepository(prisma), systemClock);
  return { corsOrigin: config.corsOrigin, authService, eventService, tokenService };
}
