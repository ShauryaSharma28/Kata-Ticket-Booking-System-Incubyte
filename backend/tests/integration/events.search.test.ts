import request from 'supertest';
import { createApp } from '../../src/app';
import { createUserWithToken } from '../helpers/auth';
import { daysFromNow } from '../helpers/dates';
import { disconnectDatabase, resetDatabase } from '../helpers/db';
import { insertEvent } from '../helpers/events';

const app = createApp();
let userAuth: string;

/** YYYY-MM-DD for a day relative to today (UTC). */
const day = (offset: number) => daysFromNow(offset).toISOString().slice(0, 10);

beforeEach(async () => {
  await resetDatabase();
  userAuth = (await createUserWithToken('USER')).authHeader;
  await insertEvent({ code: 'ROCK', name: 'Rock Night', venue: 'Arena One', category: 'concert', dateTime: daysFromNow(5), ticketPrice: 50 });
  await insertEvent({ code: 'JAZZ', name: 'Jazz Evening', venue: 'Blue Note Club', category: 'concert', dateTime: daysFromNow(15), ticketPrice: 120 });
  await insertEvent({ code: 'TECH', name: 'Tech Summit', venue: 'Expo Centre', category: 'conference', dateTime: daysFromNow(25), ticketPrice: 300 });
  await insertEvent({ code: 'OLDROCK', name: 'Rock Night Classic', venue: 'Arena One', category: 'concert', dateTime: daysFromNow(-3), ticketPrice: 40 });
});
afterAll(disconnectDatabase);

async function search(query: string) {
  return request(app).get(`/api/events/search?${query}`).set('Authorization', userAuth);
}
const codes = (body: Array<{ code: string }>) => body.map((event) => event.code);

describe('GET /api/events/search', () => {
  it('returns every upcoming event, soonest first, when no filters are given', async () => {
    const response = await search('');

    expect(response.status).toBe(200);
    expect(codes(response.body)).toEqual(['ROCK', 'JAZZ', 'TECH']);
  });

  it('matches part of the name, ignoring case, and never returns past events', async () => {
    expect(codes((await search('name=rOcK')).body)).toEqual(['ROCK']);
  });

  it('matches part of the venue, ignoring case', async () => {
    expect(codes((await search('venue=blue note')).body)).toEqual(['JAZZ']);
  });

  it('filters by category', async () => {
    expect(codes((await search('category=concert')).body)).toEqual(['ROCK', 'JAZZ']);
  });

  it('filters by a date range, including the whole "to" day', async () => {
    expect(codes((await search(`from=${day(10)}&to=${day(15)}`)).body)).toEqual(['JAZZ']);
  });

  it('filters by a price range, inclusive at both ends', async () => {
    expect(codes((await search('minPrice=50&maxPrice=120')).body)).toEqual(['ROCK', 'JAZZ']);
  });

  it('combines filters', async () => {
    expect(codes((await search('category=concert&maxPrice=100')).body)).toEqual(['ROCK']);
  });

  it('returns an empty list when nothing matches', async () => {
    const response = await search('name=opera');

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  it.each([
    ['category is unknown', 'category=opera', 'category'],
    ['a price is not a number', 'minPrice=cheap', 'minPrice'],
    ['a date is not a date', 'from=tomorrow', 'from'],
    ['"from" is after "to"', `from=${day(20)}&to=${day(10)}`, 'to'],
    ['minPrice is above maxPrice', 'minPrice=200&maxPrice=100', 'maxPrice'],
  ])('returns 400 when %s', async (_case, query, field) => {
    const response = await search(query);

    expect(response.status).toBe(400);
    expect(response.body.details).toEqual(expect.arrayContaining([expect.objectContaining({ field })]));
  });

  it('returns 401 without a token', async () => {
    const response = await request(app).get('/api/events/search');

    expect(response.status).toBe(401);
  });
});
