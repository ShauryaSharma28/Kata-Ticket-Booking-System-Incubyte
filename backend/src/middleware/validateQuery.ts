import type { NextFunction, Request, Response } from 'express';
import type { ZodType } from 'zod';
import { ValidationError } from '../errors/httpErrors';
import { toFieldErrors } from '../validation/fieldErrors';

/**
 * Parses the query string with a zod schema. Express 5 makes req.query
 * read-only, so the cleaned, typed values are stored on res.locals.query.
 */
export function validateQuery(schema: ZodType) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      throw new ValidationError('Invalid request', toFieldErrors(result.error));
    }
    res.locals.query = result.data;
    next();
  };
}
