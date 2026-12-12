import express from 'express';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { authenticate } from '../../src/middleware/authenticate';
import { requireAdmin } from '../../src/middleware/requireAdmin';
import { errorHandler } from '../../src/middleware/errorHandler';
import { JwtTokenService } from '../../src/services/jwtTokenService';

const SECRET = 'test-secret';
const tokens = new JwtTokenService(SECRET, '1h');

/** A tiny app with one protected and one admin-only route, to test the guards in isolation. */
function buildTestApp() {
  const app = express();
  app.get('/protected', authenticate(tokens), (req, res) => {
    res.json({ user: req.user });
  });
  app.get('/admin', authenticate(tokens), requireAdmin, (_req, res) => {
    res.json({ ok: true });
  });
  app.use(errorHandler);
  return app;
}

const app = buildTestApp();
const userToken = tokens.sign({ userId: 'user-1', role: 'USER' });
const adminToken = tokens.sign({ userId: 'admin-1', role: 'ADMIN' });

describe('authenticate middleware', () => {
  it('lets a request with a valid Bearer token through and exposes the user', async () => {
    const response = await request(app).get('/protected').set('Authorization', `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.user).toEqual({ userId: 'user-1', role: 'USER' });
  });

  it('returns 401 when there is no Authorization header', async () => {
    const response = await request(app).get('/protected');

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ message: 'Authentication required' });
  });

  it('returns 401 when the header is not a Bearer token', async () => {
    const response = await request(app).get('/protected').set('Authorization', `Basic ${userToken}`);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ message: 'Authentication required' });
  });

  it('returns 401 for a token signed with a different secret', async () => {
    const forged = jwt.sign({ role: 'ADMIN' }, 'attacker-secret', { subject: 'user-1' });

    const response = await request(app).get('/protected').set('Authorization', `Bearer ${forged}`);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ message: 'Invalid or expired token' });
  });

  it('returns 401 for an expired token', async () => {
    const expired = jwt.sign({ role: 'USER' }, SECRET, { subject: 'user-1', expiresIn: -10 });

    const response = await request(app).get('/protected').set('Authorization', `Bearer ${expired}`);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ message: 'Invalid or expired token' });
  });
});

describe('requireAdmin middleware', () => {
  it('returns 403 for a logged-in regular user', async () => {
    const response = await request(app).get('/admin').set('Authorization', `Bearer ${userToken}`);

    expect(response.status).toBe(403);
    expect(response.body).toEqual({ message: 'Admin access required' });
  });

  it('lets an admin through', async () => {
    const response = await request(app).get('/admin').set('Authorization', `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
  });

  it('returns 401, not 403, when nobody is logged in', async () => {
    const response = await request(app).get('/admin');

    expect(response.status).toBe(401);
  });
});
