import request from 'supertest';
import { createApp } from '../../src/app';
import { buildDependencies } from '../../src/container';

describe('CORS', () => {
  const app = createApp({ ...buildDependencies(), corsOrigins: ['https://eventra.example', 'http://localhost:5173'] });

  it.each(['https://eventra.example', 'http://localhost:5173'])('lets the allowed frontend %s call the API', async (origin) => {
    const response = await request(app).get('/api/health').set('Origin', origin);

    expect(response.headers['access-control-allow-origin']).toBe(origin);
  });

  it('does not let other websites call the API from a browser', async () => {
    const response = await request(app).get('/api/health').set('Origin', 'https://evil.example');

    expect(response.headers['access-control-allow-origin']).toBeUndefined();
  });
});
