import { loadConfig } from './config/env';
import { prisma } from './lib/prisma';
import { PrismaBookingRepository } from './repositories/prismaBookingRepository';
import { PrismaEventRepository } from './repositories/prismaEventRepository';
import { PrismaUserRepository } from './repositories/prismaUserRepository';
import { AuthService } from './services/authService';
import { BcryptPasswordHasher } from './services/bcryptPasswordHasher';
import { BookingService } from './services/bookingService';
import { systemClock } from './services/clock';
import { EventService } from './services/eventService';
import { JwtTokenService } from './services/jwtTokenService';
import type { TokenService } from './services/tokenService';

/** Everything the HTTP layer needs, built in one place (the composition root). */
export interface AppDependencies {
  corsOrigins: string[] | undefined;
  authService: AuthService;
  eventService: EventService;
  bookingService: BookingService;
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
  const eventRepository = new PrismaEventRepository(prisma);
  const eventService = new EventService(eventRepository, systemClock);
  const bookingService = new BookingService(new PrismaBookingRepository(prisma), eventRepository, systemClock);
  return { corsOrigins: config.corsOrigins, authService, eventService, bookingService, tokenService };
}
