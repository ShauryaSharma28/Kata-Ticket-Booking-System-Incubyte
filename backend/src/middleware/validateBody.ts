import type { NextFunction, Request, Response } from 'express';
import type { ZodType } from 'zod';
import { ValidationError } from '../errors/httpErrors';

/**
 * Parses req.body with a zod schema. On success the cleaned value replaces
 * req.body; on failure a 400 lists each invalid field and why.
 */
export function validateBody(schema: ZodType) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body ?? {});
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      throw new ValidationError('Invalid request', details);
    }
    req.body = result.data;
    next();
  };
}
