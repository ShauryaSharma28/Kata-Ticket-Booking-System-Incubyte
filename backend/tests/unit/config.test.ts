import { loadConfig } from '../../src/config/env';

describe('loadConfig', () => {
  it('fails fast with a helpful message when JWT_SECRET is missing', () => {
    expect(() => loadConfig({})).toThrow(/JWT_SECRET is not set/);
  });

  it('applies safe defaults for optional settings', () => {
    expect(loadConfig({ JWT_SECRET: 's' })).toEqual({
      jwtSecret: 's',
      jwtExpiresIn: '1d',
      bcryptRounds: 10,
      corsOrigins: undefined,
    });
  });

  it('reads a comma-separated list of allowed frontend origins', () => {
    const config = loadConfig({ JWT_SECRET: 's', CORS_ORIGIN: 'https://eventra.vercel.app, http://localhost:5173,' });

    expect(config.corsOrigins).toEqual(['https://eventra.vercel.app', 'http://localhost:5173']);
  });

  it('requires CORS_ORIGIN in production, so the API is never open to every website by accident', () => {
    expect(() => loadConfig({ JWT_SECRET: 's', NODE_ENV: 'production' })).toThrow(/CORS_ORIGIN is not set/);
  });
});
