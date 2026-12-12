import request from 'supertest';
import { createApp } from '../../src/app';
import { createUserWithToken } from '../helpers/auth';
import { disconnectDatabase, resetDatabase } from '../helpers/db';
import { insertEvent } from '../helpers/events';

const app = createApp();

beforeEach(resetDatabase);
afterAll(disconnectDatabase);

const book = (eventId: string, tickets: number, auth: string) =>
  request(app).post(`/api/events/${eventId}/book`).set('Authorization', auth).send({ tickets });

describe('GET /api/bookings/me', () => {
  it("returns only the logged-in user's bookings, newest first, with event details", async () => {
    const alice = (await createUserWithToken('USER')).authHeader;
    const bob = (await createUserWithToken('USER')).authHeader;
    const rock = await insertEvent({ code: 'ROCK', name: 'Rock Night' });
    const jazz = await insertEvent({ code: 'JAZZ', name: 'Jazz Evening' });

    await book(rock.id, 1, alice);
    await book(jazz.id, 2, alice);
    await book(rock.id, 3, bob);

    const response = await request(app).get('/api/bookings/me').set('Authorization', alice);

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(2);
    expect(response.body.map((b: { event: { code: string } }) => b.event.code)).toEqual(['JAZZ', 'ROCK']);
    expect(response.body[0]).toMatchObject({ tickets: 2, status: 'confirmed', event: { name: 'Jazz Evening' } });
  });

  it("includes the event's poster image so bookings can be shown as tickets", async () => {
    const auth = (await createUserWithToken('USER')).authHeader;
    const gala = await insertEvent({ imageUrl: 'https://images.example.com/gala.jpg' });
    await book(gala.id, 1, auth);

    const response = await request(app).get('/api/bookings/me').set('Authorization', auth);

    expect(response.body[0].event.imageUrl).toBe('https://images.example.com/gala.jpg');
  });

  it('returns an empty list for a user without bookings', async () => {
    const auth = (await createUserWithToken('USER')).authHeader;

    const response = await request(app).get('/api/bookings/me').set('Authorization', auth);

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  it('returns 401 without a token', async () => {
    const response = await request(app).get('/api/bookings/me');

    expect(response.status).toBe(401);
  });
});
