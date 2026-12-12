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
      corsOrigin: undefined,
    });
  });
});
