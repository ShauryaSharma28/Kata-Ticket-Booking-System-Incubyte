import request from 'supertest';
import { createApp } from '../../src/app';
import { prisma } from '../../src/lib/prisma';
import { createUserWithToken } from '../helpers/auth';
import { daysFromNow } from '../helpers/dates';
import { disconnectDatabase, resetDatabase } from '../helpers/db';
import { insertEvent } from '../helpers/events';

const app = createApp();
let userAuth: string;

const seatsOf = async (id: string) => (await prisma.event.findUniqueOrThrow({ where: { id } })).seatsAvailable;
const book = (eventId: string, body: unknown, auth = userAuth) =>
  request(app).post(`/api/events/${eventId}/book`).set('Authorization', auth).send(body as object);

beforeEach(async () => {
  await resetDatabase();
  userAuth = (await createUserWithToken('USER')).authHeader;
});
afterAll(disconnectDatabase);

describe('POST /api/events/:id/book', () => {
  it('books tickets, returns 201 with the booking and reduces seats by that amount', async () => {
    const event = await insertEvent({ code: 'ROCK', name: 'Rock Night', ticketPrice: 25, seatsAvailable: 50 });

    const response = await book(event.id, { tickets: 2 });

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      id: expect.any(String),
      userId: expect.any(String),
      eventId: event.id,
      tickets: 2,
      unitPrice: 25,
      totalPrice: 50,
      status: 'confirmed',
      bookedAt: expect.any(String),
      cancelledAt: null,
      event: {
        id: event.id,
        code: 'ROCK',
        name: 'Rock Night',
        venue: event.venue,
        category: 'concert',
        dateTime: event.dateTime.toISOString(),
        imageUrl: null,
      },
    });
    expect(await seatsOf(event.id)).toBe(48);
  });

  it('keeps the price paid even if the event price changes later', async () => {
    const event = await insertEvent({ ticketPrice: 30 });
    const { body } = await book(event.id, { tickets: 2 });

    await prisma.event.update({ where: { id: event.id }, data: { ticketPrice: 99 } });

    const stored = await prisma.booking.findUniqueOrThrow({ where: { id: body.id } });
    expect(stored.unitPrice.toNumber()).toBe(30);
    expect(stored.totalPrice.toNumber()).toBe(60);
  });

  it.each([
    ['zero', 0],
    ['negative', -1],
    ['fractional', 2.5],
    ['a string', '2'],
    ['missing', undefined],
  ])('returns 400 and leaves seats unchanged when tickets is %s', async (_case, tickets) => {
    const event = await insertEvent({ seatsAvailable: 10 });

    const response = await book(event.id, { tickets });

    expect(response.status).toBe(400);
    expect(response.body.details).toEqual(expect.arrayContaining([expect.objectContaining({ field: 'tickets' })]));
    expect(await seatsOf(event.id)).toBe(10);
  });

  it('returns 409 when asking for more tickets than seats left', async () => {
    const event = await insertEvent({ seatsAvailable: 3 });

    const response = await book(event.id, { tickets: 4 });

    expect(response.status).toBe(409);
    expect(response.body).toEqual({ message: 'Only 3 seats left for this event' });
    expect(await seatsOf(event.id)).toBe(3);
  });

  it('returns 409 for a sold-out event', async () => {
    const event = await insertEvent({ seatsAvailable: 0 });

    const response = await book(event.id, { tickets: 1 });

    expect(response.status).toBe(409);
    expect(response.body).toEqual({ message: 'This event is sold out' });
  });

  it('returns 400 for an event that has already started', async () => {
    const event = await insertEvent({ dateTime: daysFromNow(-1) });

    const response = await book(event.id, { tickets: 1 });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ message: 'Cannot book an event that has already started' });
  });

  it('returns 404 for an unknown event', async () => {
    const response = await book('00000000-0000-0000-0000-000000000000', { tickets: 1 });

    expect(response.status).toBe(404);
  });

  it('returns 401 without a token', async () => {
    const event = await insertEvent();

    const response = await request(app).post(`/api/events/${event.id}/book`).send({ tickets: 1 });

    expect(response.status).toBe(401);
  });
});

describe('booking under concurrency', () => {
  it('lets only one of two simultaneous 4-ticket requests succeed when 5 seats remain', async () => {
    const event = await insertEvent({ seatsAvailable: 5 });
    const alice = (await createUserWithToken('USER')).authHeader;
    const bob = (await createUserWithToken('USER')).authHeader;

    const responses = await Promise.all([book(event.id, { tickets: 4 }, alice), book(event.id, { tickets: 4 }, bob)]);

    expect(responses.map((r) => r.status).sort()).toEqual([201, 409]);
    expect(await seatsOf(event.id)).toBe(1);
    expect(await prisma.booking.count({ where: { eventId: event.id } })).toBe(1);
  });

  it('never oversells when many users race for the last seats', async () => {
    const event = await insertEvent({ seatsAvailable: 5 });
    const users = await Promise.all(Array.from({ length: 10 }, () => createUserWithToken('USER')));

    const responses = await Promise.all(users.map((u) => book(event.id, { tickets: 1 }, u.authHeader)));

    expect(responses.filter((r) => r.status === 201)).toHaveLength(5);
    expect(responses.filter((r) => r.status === 409)).toHaveLength(5);
    expect(await seatsOf(event.id)).toBe(0);
  });
});
