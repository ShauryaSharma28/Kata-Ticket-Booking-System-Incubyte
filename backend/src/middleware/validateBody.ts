import type { NextFunction, Request, Response } from 'express';
import type { ZodType } from 'zod';
import { ValidationError } from '../errors/httpErrors';
import { toFieldErrors } from '../validation/fieldErrors';

/**
 * Parses req.body with a zod schema. On success the cleaned value replaces
 * req.body; on failure a 400 lists each invalid field and why.
 */
export function validateBody(schema: ZodType) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body ?? {});
    if (!result.success) {
      throw new ValidationError('Invalid request', toFieldErrors(result.error));
    }
    req.body = result.data;
    next();
  };
}
