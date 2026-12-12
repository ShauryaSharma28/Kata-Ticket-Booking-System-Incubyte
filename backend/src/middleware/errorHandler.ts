import type { NextFunction, Request, Response } from 'express';
import { Prisma } from '@prisma/client';
import { HttpError } from '../errors/httpErrors';

/**
 * Database errors that are a client-visible conflict rather than a bug.
 * They occur when two requests race past the services' own checks.
 */
const prismaConflicts: Record<string, string> = {
  P2002: 'A record with this value already exists', // unique constraint
  P2003: 'This record is still in use by other records', // foreign key (ON DELETE RESTRICT)
};

/**
 * Last middleware in the chain: turns any thrown error into a JSON response.
 * Known errors keep their status; anything unexpected becomes a 500 without leaking internals.
 */
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof HttpError) {
    res.status(err.statusCode).json(
      err.details === undefined ? { message: err.message } : { message: err.message, details: err.details },
    );
    return;
  }

  if (isMalformedJson(err)) {
    res.status(400).json({ message: 'Malformed JSON body' });
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code in prismaConflicts) {
    res.status(409).json({ message: prismaConflicts[err.code] });
    return;
  }

  console.error(err);
  res.status(500).json({ message: 'Something went wrong' });
}

function isMalformedJson(err: unknown): boolean {
  return err instanceof SyntaxError && (err as { type?: string }).type === 'entity.parse.failed';
}
