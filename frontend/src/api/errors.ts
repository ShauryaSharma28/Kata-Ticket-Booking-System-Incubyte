import { isAxiosError } from 'axios';

interface ApiErrorBody {
  message?: string;
  details?: Array<{ field: string; message: string }>;
}

/** A human-readable message for any failed request. */
export function getErrorMessage(error: unknown): string {
  if (isAxiosError<ApiErrorBody>(error)) {
    if (!error.response) {
      return 'Cannot reach the server. Check your connection and try again.';
    }
    if (error.response.data?.message) {
      return error.response.data.message;
    }
  }
  return 'Something went wrong. Please try again.';
}

/** Validation details from a 400 response, as { field: message } (first message per field). */
export function getFieldErrors(error: unknown): Record<string, string> {
  if (!isAxiosError<ApiErrorBody>(error)) return {};
  const fieldErrors: Record<string, string> = {};
  for (const { field, message } of error.response?.data?.details ?? []) {
    fieldErrors[field] ??= message;
  }
  return fieldErrors;
}
