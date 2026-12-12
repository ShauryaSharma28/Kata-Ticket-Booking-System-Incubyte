import { AxiosError } from 'axios';
import { getErrorMessage, getFieldErrors } from './errors';
import { apiError } from '../test/apiErrors';

describe('getErrorMessage', () => {
  it("uses the API's message when there is one", () => {
    expect(getErrorMessage(apiError(409, { message: 'This event is sold out' }))).toBe('This event is sold out');
  });

  it('explains when the server cannot be reached', () => {
    expect(getErrorMessage(new AxiosError('Network Error', 'ERR_NETWORK'))).toBe(
      'Cannot reach the server. Check your connection and try again.',
    );
  });

  it('falls back to a generic message for anything else', () => {
    expect(getErrorMessage(new Error('boom'))).toBe('Something went wrong. Please try again.');
  });
});

describe('getFieldErrors', () => {
  it('maps validation details to one message per field', () => {
    const error = apiError(400, {
      message: 'Invalid request',
      details: [
        { field: 'email', message: 'Enter a valid email address' },
        { field: 'password', message: 'Password must be at least 8 characters' },
      ],
    });

    expect(getFieldErrors(error)).toEqual({
      email: 'Enter a valid email address',
      password: 'Password must be at least 8 characters',
    });
  });

  it('returns an empty object when there are no details', () => {
    expect(getFieldErrors(apiError(401, { message: 'Invalid email or password' }))).toEqual({});
  });
});
