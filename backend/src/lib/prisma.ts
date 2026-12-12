import { PrismaClient } from '@prisma/client';

/** Single shared Prisma client so the app does not open a new connection pool per request. */
export const prisma = new PrismaClient();
