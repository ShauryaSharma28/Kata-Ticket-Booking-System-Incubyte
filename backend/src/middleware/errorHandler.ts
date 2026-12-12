import type { NextFunction, Request, Response } from 'express';
import { Prisma } from '@prisma/client';
import { HttpError } from '../errors/httpErrors';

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

  // A unique constraint can still fail if two requests race past the service's own check.
  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
    res.status(409).json({ message: 'A record with this value already exists' });
    return;
  }

  // A foreign key blocked the change, e.g. a booking arrived just before an event delete.
  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2003') {
    res.status(409).json({ message: 'This record is still in use by other records' });
    return;
  }

  console.error(err);
  res.status(500).json({ message: 'Something went wrong' });
}

function isMalformedJson(err: unknown): boolean {
  return err instanceof SyntaxError && (err as { type?: string }).type === 'entity.parse.failed';
}
