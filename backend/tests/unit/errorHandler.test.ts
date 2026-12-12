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

  it('maps a foreign-key violation (P2003) to 409, e.g. deleting an event that just got a booking', async () => {
    const error = new Prisma.PrismaClientKnownRequestError('Foreign key constraint failed', {
      code: 'P2003',
      clientVersion: 'test',
    });

    const response = await request(appThrowing(error)).get('/boom');

    expect(response.status).toBe(409);
    expect(response.body).toEqual({ message: 'This record is still in use by other records' });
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
