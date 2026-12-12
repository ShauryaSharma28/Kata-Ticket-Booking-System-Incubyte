import request from 'supertest';
import { createApp } from '../../src/app';
import { prisma } from '../../src/lib/prisma';
import { createUserWithToken } from '../helpers/auth';
import { daysFromNow } from '../helpers/dates';
import { disconnectDatabase, resetDatabase } from '../helpers/db';
import { insertEvent } from '../helpers/events';

const app = createApp();
const UNKNOWN_ID = '00000000-0000-0000-0000-000000000000';
let adminAuth: string;
let userAuth: string;
let eventId: string;

beforeEach(async () => {
  await resetDatabase();
  adminAuth = (await createUserWithToken('ADMIN')).authHeader;
  userAuth = (await createUserWithToken('USER')).authHeader;
  eventId = (await insertEvent({ code: 'ROCK-2027', name: 'Rock Night', seatsAvailable: 80 })).id;
});
afterAll(disconnectDatabase);

describe('PUT /api/events/:id', () => {
  it('lets an admin update some fields and returns the updated event', async () => {
    const newDate = daysFromNow(40).toISOString();

    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set('Authorization', adminAuth)
      .send({ name: 'Rock Night Reloaded', dateTime: newDate, ticketPrice: 75.5 });

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      id: eventId,
      code: 'ROCK-2027',
      name: 'Rock Night Reloaded',
      dateTime: newDate,
      ticketPrice: 75.5,
      seatsAvailable: 80,
    });
  });

  it('sets and then clears the poster image URL', async () => {
    const imageUrl = 'https://images.example.com/poster.jpg';

    const set = await request(app).put(`/api/events/${eventId}`).set('Authorization', adminAuth).send({ imageUrl });
    const cleared = await request(app)
      .put(`/api/events/${eventId}`)
      .set('Authorization', adminAuth)
      .send({ imageUrl: null });

    expect(set.body.imageUrl).toBe(imageUrl);
    expect(cleared.status).toBe(200);
    expect(cleared.body.imageUrl).toBeNull();
  });

  it('returns 409 when the new code belongs to another event', async () => {
    await insertEvent({ code: 'JAZZ-2027' });

    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set('Authorization', adminAuth)
      .send({ code: 'jazz-2027' });

    expect(response.status).toBe(409);
    expect(response.body).toEqual({ message: 'An event with code JAZZ-2027 already exists' });
  });

  it('returns 400 when trying to set seats directly, pointing to add-seats instead', async () => {
    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set('Authorization', adminAuth)
      .send({ seatsAvailable: 500 });

    expect(response.status).toBe(400);
    expect(response.body.details).toEqual([
      { field: 'seatsAvailable', message: 'Seats cannot be edited here; use POST /api/events/:id/add-seats' },
    ]);
    expect((await prisma.event.findUniqueOrThrow({ where: { id: eventId } })).seatsAvailable).toBe(80);
  });

  it('returns 400 for an empty update', async () => {
    const response = await request(app).put(`/api/events/${eventId}`).set('Authorization', adminAuth).send({});

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Invalid request');
  });

  it('returns 400 for an invalid field value', async () => {
    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set('Authorization', adminAuth)
      .send({ category: 'opera' });

    expect(response.status).toBe(400);
  });

  it('returns 403 for a regular user', async () => {
    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set('Authorization', userAuth)
      .send({ name: 'Hacked' });

    expect(response.status).toBe(403);
  });

  it('returns 404 for an unknown event', async () => {
    const response = await request(app)
      .put(`/api/events/${UNKNOWN_ID}`)
      .set('Authorization', adminAuth)
      .send({ name: 'Ghost' });

    expect(response.status).toBe(404);
  });
});

describe('DELETE /api/events/:id', () => {
  it('lets an admin delete an event and returns 204', async () => {
    const response = await request(app).delete(`/api/events/${eventId}`).set('Authorization', adminAuth);

    expect(response.status).toBe(204);
    expect(await prisma.event.findUnique({ where: { id: eventId } })).toBeNull();
  });

  it('returns 403 for a regular user and keeps the event', async () => {
    const response = await request(app).delete(`/api/events/${eventId}`).set('Authorization', userAuth);

    expect(response.status).toBe(403);
    expect(await prisma.event.findUnique({ where: { id: eventId } })).not.toBeNull();
  });

  it('returns 409 for an event with bookings, even cancelled ones, and keeps it', async () => {
    const booked = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set('Authorization', userAuth)
      .send({ tickets: 1 });
    await request(app).post(`/api/bookings/${booked.body.id}/cancel`).set('Authorization', userAuth);

    const response = await request(app).delete(`/api/events/${eventId}`).set('Authorization', adminAuth);

    expect(response.status).toBe(409);
    expect(response.body).toEqual({ message: 'Cannot delete an event that has bookings' });
    expect(await prisma.event.findUnique({ where: { id: eventId } })).not.toBeNull();
  });

  it('returns 404 for an unknown event', async () => {
    const response = await request(app).delete(`/api/events/${UNKNOWN_ID}`).set('Authorization', adminAuth);

    expect(response.status).toBe(404);
  });
});
