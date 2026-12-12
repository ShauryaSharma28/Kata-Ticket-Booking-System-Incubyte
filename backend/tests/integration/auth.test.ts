import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createApp } from '../../src/app';
import { prisma } from '../../src/lib/prisma';
import { disconnectDatabase, resetDatabase } from '../helpers/db';

const app = createApp();
const newUser = { name: 'Asha Rao', email: 'asha@example.com', password: 'secret123' };

beforeEach(resetDatabase);
afterAll(disconnectDatabase);

describe('POST /api/auth/register', () => {
  it('creates the account and returns 201 with the user and a token', async () => {
    const response = await request(app).post('/api/auth/register').send(newUser);

    expect(response.status).toBe(201);
    expect(response.body.user).toEqual({
      id: expect.any(String),
      name: 'Asha Rao',
      email: 'asha@example.com',
      role: 'USER',
    });
    expect(response.body.token).toEqual(expect.any(String));
  });

  it('stores a bcrypt hash in the database, never the plain password', async () => {
    await request(app).post('/api/auth/register').send(newUser);

    const stored = await prisma.user.findUniqueOrThrow({ where: { email: 'asha@example.com' } });
    expect(stored.passwordHash).not.toBe('secret123');
    expect(stored.passwordHash).toMatch(/^\$2[aby]\$/);
  });

  it('ignores a role in the request body, so nobody can register as an admin', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ ...newUser, role: 'ADMIN' });

    expect(response.status).toBe(201);
    expect(response.body.user.role).toBe('USER');
  });

  it('returns 409 when the email is already registered', async () => {
    await request(app).post('/api/auth/register').send(newUser);

    const response = await request(app)
      .post('/api/auth/register')
      .send({ ...newUser, email: 'ASHA@example.com' });

    expect(response.status).toBe(409);
    expect(response.body).toEqual({ message: 'An account with this email already exists' });
  });

  it.each([
    ['name is missing', { email: 'asha@example.com', password: 'secret123' }, 'name'],
    ['email is invalid', { ...newUser, email: 'not-an-email' }, 'email'],
    ['password is shorter than 8 characters', { ...newUser, password: 'short' }, 'password'],
  ])('returns 400 with field details when %s', async (_case, body, field) => {
    const response = await request(app).post('/api/auth/register').send(body);

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Invalid request');
    expect(response.body.details).toEqual(
      expect.arrayContaining([expect.objectContaining({ field })]),
    );
  });
});

describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    await request(app).post('/api/auth/register').send(newUser);
  });

  it('returns 200 with the user and a signed JWT carrying the user id and role', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: 'asha@example.com', password: 'secret123' });

    expect(response.status).toBe(200);
    expect(response.body.user).toMatchObject({ email: 'asha@example.com', role: 'USER' });
    expect(response.body.user).not.toHaveProperty('passwordHash');

    const claims = jwt.verify(response.body.token, process.env.JWT_SECRET!) as jwt.JwtPayload;
    expect(claims).toMatchObject({ sub: response.body.user.id, role: 'USER' });
    expect(claims.exp).toBeGreaterThan(claims.iat!);
  });

  it('returns 401 for a wrong password', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: 'asha@example.com', password: 'wrong-password' });

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ message: 'Invalid email or password' });
  });

  it('returns 400 when the password is missing', async () => {
    const response = await request(app).post('/api/auth/login').send({ email: 'asha@example.com' });

    expect(response.status).toBe(400);
    expect(response.body.details).toEqual(
      expect.arrayContaining([expect.objectContaining({ field: 'password' })]),
    );
  });

  it('returns 400 for a malformed JSON body instead of crashing', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": ');

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ message: 'Malformed JSON body' });
  });
});
