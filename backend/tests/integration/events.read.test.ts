import request from 'supertest';
import { createApp } from '../../src/app';
import { createUserWithToken } from '../helpers/auth';
import { daysFromNow } from '../helpers/dates';
import { disconnectDatabase, resetDatabase } from '../helpers/db';
import { insertEvent } from '../helpers/events';

const app = createApp();
let userAuth: string;

beforeEach(async () => {
  await resetDatabase();
  userAuth = (await createUserWithToken('USER')).authHeader;
});
afterAll(disconnectDatabase);

describe('GET /api/events', () => {
  it('returns only upcoming events, soonest first', async () => {
    await insertEvent({ code: 'LATER', dateTime: daysFromNow(20) });
    await insertEvent({ code: 'PAST', dateTime: daysFromNow(-1) });
    await insertEvent({ code: 'SOON', dateTime: daysFromNow(2) });

    const response = await request(app).get('/api/events').set('Authorization', userAuth);

    expect(response.status).toBe(200);
    expect(response.body.map((event: { code: string }) => event.code)).toEqual(['SOON', 'LATER']);
  });

  it('returns prices as numbers and dates as ISO strings', async () => {
    await insertEvent({ code: 'PRICED', ticketPrice: '19.50' });

    const response = await request(app).get('/api/events').set('Authorization', userAuth);

    expect(response.body[0].ticketPrice).toBe(19.5);
    expect(response.body[0].dateTime).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it('returns 401 without a token', async () => {
    const response = await request(app).get('/api/events');

    expect(response.status).toBe(401);
  });
});

describe('GET /api/events/:id', () => {
  it('returns the event', async () => {
    const event = await insertEvent({ code: 'ONE' });

    const response = await request(app).get(`/api/events/${event.id}`).set('Authorization', userAuth);

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ id: event.id, code: 'ONE' });
  });

  it('returns 404 for an unknown id', async () => {
    const response = await request(app)
      .get('/api/events/00000000-0000-0000-0000-000000000000')
      .set('Authorization', userAuth);

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ message: 'Event not found' });
  });
});
