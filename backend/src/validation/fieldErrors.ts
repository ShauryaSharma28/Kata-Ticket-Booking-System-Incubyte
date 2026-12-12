import type { ZodError } from 'zod';

export interface FieldError {
  field: string;
  message: string;
}

/** Turns zod issues into the API's { field, message } error details. */
export function toFieldErrors(error: ZodError): FieldError[] {
  return error.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message }));
}
