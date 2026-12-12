import { AxiosError, AxiosHeaders } from 'axios';

/** Builds the error axios throws when the API answers with a non-2xx status. */
export function apiError(status: number, data: unknown): AxiosError {
  const config = { headers: new AxiosHeaders() };
  return new AxiosError('Request failed', 'ERR_BAD_RESPONSE', config, null, {
    status,
    statusText: '',
    headers: {},
    config,
    data,
  });
}
