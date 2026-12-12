import request from 'supertest';
import { createApp } from '../../src/app';
import { createUserWithToken } from '../helpers/auth';
import { daysFromNow } from '../helpers/dates';
import { disconnectDatabase, resetDatabase } from '../helpers/db';

const app = createApp();
let adminAuth: string;
let userAuth: string;

const validEvent = () => ({
  code: 'rock-2027',
  name: 'Rock Night',
  venue: 'Arena One',
  category: 'concert',
  dateTime: daysFromNow(30).toISOString(),
  ticketPrice: 49.99,
  seatsAvailable: 100,
});

beforeEach(async () => {
  await resetDatabase();
  adminAuth = (await createUserWithToken('ADMIN')).authHeader;
  userAuth = (await createUserWithToken('USER')).authHeader;
});
afterAll(disconnectDatabase);

describe('POST /api/events', () => {
  it('lets an admin create an event and returns 201 with the stored event', async () => {
    const body = validEvent();

    const response = await request(app).post('/api/events').set('Authorization', adminAuth).send(body);

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      id: expect.any(String),
      code: 'ROCK-2027',
      name: 'Rock Night',
      venue: 'Arena One',
      category: 'concert',
      dateTime: body.dateTime,
      ticketPrice: 49.99,
      seatsAvailable: 100,
      imageUrl: null,
    });
  });

  it('stores an optional https poster image URL', async () => {
    const imageUrl = 'https://images.example.com/rock-night.jpg';

    const response = await request(app)
      .post('/api/events')
      .set('Authorization', adminAuth)
      .send({ ...validEvent(), imageUrl });

    expect(response.status).toBe(201);
    expect(response.body.imageUrl).toBe(imageUrl);
  });

  it('returns 401 without a token', async () => {
    const response = await request(app).post('/api/events').send(validEvent());

    expect(response.status).toBe(401);
  });

  it('returns 403 for a regular user', async () => {
    const response = await request(app).post('/api/events').set('Authorization', userAuth).send(validEvent());

    expect(response.status).toBe(403);
  });

  it('returns 409 with a clear message when the code already exists', async () => {
    await request(app).post('/api/events').set('Authorization', adminAuth).send(validEvent());

    const response = await request(app)
      .post('/api/events')
      .set('Authorization', adminAuth)
      .send({ ...validEvent(), code: 'ROCK-2027', name: 'Another show' });

    expect(response.status).toBe(409);
    expect(response.body).toEqual({ message: 'An event with code ROCK-2027 already exists' });
  });

  it('returns 400 when the date is in the past', async () => {
    const response = await request(app)
      .post('/api/events')
      .set('Authorization', adminAuth)
      .send({ ...validEvent(), dateTime: daysFromNow(-1).toISOString() });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Event date and time must be in the future');
  });

  it.each([
    ['name is missing', { name: undefined }, 'name'],
    ['category is not one of the four', { category: 'opera' }, 'category'],
    ['price is negative', { ticketPrice: -1 }, 'ticketPrice'],
    ['price has more than 2 decimals', { ticketPrice: 10.555 }, 'ticketPrice'],
    ['seats are fractional', { seatsAvailable: 2.5 }, 'seatsAvailable'],
    ['seats are negative', { seatsAvailable: -5 }, 'seatsAvailable'],
    ['date is not a date', { dateTime: 'next friday' }, 'dateTime'],
    ['code has spaces', { code: 'ROCK 2027' }, 'code'],
    ['image URL is not a URL', { imageUrl: 'poster.jpg' }, 'imageUrl'],
    ['image URL is not https', { imageUrl: 'javascript:alert(1)' }, 'imageUrl'],
  ])('returns 400 when %s', async (_case, override, field) => {
    const response = await request(app)
      .post('/api/events')
      .set('Authorization', adminAuth)
      .send({ ...validEvent(), ...override });

    expect(response.status).toBe(400);
    expect(response.body.details).toEqual(expect.arrayContaining([expect.objectContaining({ field })]));
  });
});
