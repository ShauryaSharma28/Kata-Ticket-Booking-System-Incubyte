import express from 'express';
import request from 'supertest';
import { Prisma } from '@prisma/client';
import { errorHandler } from '../../src/middleware/errorHandler';

/** Builds an app whose only route throws the given error, so each mapping can be checked. */
function appThrowing(error: unknown) {
  const app = express();
  app.get('/boom', () => {
    throw error;
  });
  app.use(errorHandler);
  return app;
}

describe('errorHandler', () => {
  it('maps a Prisma unique-constraint violation (P2002) to 409', async () => {
    const error = new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
      code: 'P2002',
      clientVersion: 'test',
    });

    const response = await request(appThrowing(error)).get('/boom');

    expect(response.status).toBe(409);
    expect(response.body).toEqual({ message: 'A record with this value already exists' });
  });

  it('hides unexpected errors behind a generic 500 message', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    const response = await request(appThrowing(new Error('database password is xyz'))).get('/boom');

    expect(response.status).toBe(500);
    expect(response.body).toEqual({ message: 'Something went wrong' });
    expect(JSON.stringify(response.body)).not.toContain('xyz');
    consoleError.mockRestore();
  });
});
