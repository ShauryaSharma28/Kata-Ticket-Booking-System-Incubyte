import request from 'supertest';
import { createApp } from '../../src/app';
import { prisma } from '../../src/lib/prisma';
import { createUserWithToken } from '../helpers/auth';
import { disconnectDatabase, resetDatabase } from '../helpers/db';
import { insertEvent } from '../helpers/events';

const app = createApp();
let adminAuth: string;
let userAuth: string;
let eventId: string;

const seatsInDb = async () => (await prisma.event.findUniqueOrThrow({ where: { id: eventId } })).seatsAvailable;

beforeEach(async () => {
  await resetDatabase();
  adminAuth = (await createUserWithToken('ADMIN')).authHeader;
  userAuth = (await createUserWithToken('USER')).authHeader;
  eventId = (await insertEvent({ seatsAvailable: 20 })).id;
});
afterAll(disconnectDatabase);

describe('POST /api/events/:id/add-seats', () => {
  it('lets an admin add seats and returns the updated event', async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set('Authorization', adminAuth)
      .send({ seats: 50 });

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ id: eventId, seatsAvailable: 70 });
    expect(await seatsInDb()).toBe(70);
  });

  it('applies every addition when several arrive at the same time (atomic increment)', async () => {
    await Promise.all(
      Array.from({ length: 10 }, () =>
        request(app).post(`/api/events/${eventId}/add-seats`).set('Authorization', adminAuth).send({ seats: 5 }),
      ),
    );

    expect(await seatsInDb()).toBe(70);
  });

  it.each([
    ['zero', 0],
    ['negative', -5],
    ['fractional', 2.5],
    ['not a number', 'ten'],
  ])('returns 400 and leaves seats unchanged when seats is %s', async (_case, seats) => {
    const response = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set('Authorization', adminAuth)
      .send({ seats });

    expect(response.status).toBe(400);
    expect(response.body.details).toEqual(expect.arrayContaining([expect.objectContaining({ field: 'seats' })]));
    expect(await seatsInDb()).toBe(20);
  });

  it('returns 403 for a regular user', async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set('Authorization', userAuth)
      .send({ seats: 50 });

    expect(response.status).toBe(403);
    expect(await seatsInDb()).toBe(20);
  });

  it('returns 404 for an unknown event', async () => {
    const response = await request(app)
      .post('/api/events/00000000-0000-0000-0000-000000000000/add-seats')
      .set('Authorization', adminAuth)
      .send({ seats: 5 });

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ message: 'Event not found' });
  });
});
