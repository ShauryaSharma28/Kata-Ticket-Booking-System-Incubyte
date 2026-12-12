import request from 'supertest';
import { createApp } from '../../src/app';
import { prisma } from '../../src/lib/prisma';
import { createUserWithToken } from '../helpers/auth';
import { daysFromNow } from '../helpers/dates';
import { disconnectDatabase, resetDatabase } from '../helpers/db';
import { insertEvent } from '../helpers/events';

const app = createApp();
let aliceAuth: string;
let eventId: string;
let bookingId: string;

const seats = async () => (await prisma.event.findUniqueOrThrow({ where: { id: eventId } })).seatsAvailable;
const cancel = (id: string, auth = aliceAuth) =>
  request(app).post(`/api/bookings/${id}/cancel`).set('Authorization', auth);

beforeEach(async () => {
  await resetDatabase();
  aliceAuth = (await createUserWithToken('USER')).authHeader;
  eventId = (await insertEvent({ seatsAvailable: 10 })).id;
  const booked = await request(app)
    .post(`/api/events/${eventId}/book`)
    .set('Authorization', aliceAuth)
    .send({ tickets: 4 });
  bookingId = booked.body.id;
});
afterAll(disconnectDatabase);

describe('POST /api/bookings/:id/cancel', () => {
  it('cancels the booking, returns it, and puts the tickets back', async () => {
    expect(await seats()).toBe(6);

    const response = await cancel(bookingId);

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ id: bookingId, status: 'cancelled', cancelledAt: expect.any(String) });
    expect(await seats()).toBe(10);
    expect(await prisma.booking.findUnique({ where: { id: bookingId } })).toMatchObject({ status: 'cancelled' });
  });

  it("returns 403 for another user's booking and changes nothing", async () => {
    const mallory = (await createUserWithToken('USER')).authHeader;

    const response = await cancel(bookingId, mallory);

    expect(response.status).toBe(403);
    expect(response.body).toEqual({ message: 'You can only cancel your own bookings' });
    expect(await seats()).toBe(6);
  });

  it('returns 409 when cancelling twice and returns the seats only once', async () => {
    await cancel(bookingId);

    const response = await cancel(bookingId);

    expect(response.status).toBe(409);
    expect(response.body).toEqual({ message: 'This booking is already cancelled' });
    expect(await seats()).toBe(10);
  });

  it('returns 400 once the event has started', async () => {
    await prisma.event.update({ where: { id: eventId }, data: { dateTime: daysFromNow(-1) } });

    const response = await cancel(bookingId);

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ message: 'Cannot cancel a booking after the event has started' });
    expect(await seats()).toBe(6);
  });

  it('returns 404 for an unknown booking', async () => {
    const response = await cancel('00000000-0000-0000-0000-000000000000');

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ message: 'Booking not found' });
  });

  it('returns 401 without a token', async () => {
    const response = await request(app).post(`/api/bookings/${bookingId}/cancel`);

    expect(response.status).toBe(401);
  });

  it('returns the seats exactly once when two cancel requests arrive together', async () => {
    const responses = await Promise.all([cancel(bookingId), cancel(bookingId)]);

    expect(responses.map((r) => r.status).sort()).toEqual([200, 409]);
    expect(await seats()).toBe(10);
  });
});
