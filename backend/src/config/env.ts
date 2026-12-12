/** Typed access to environment settings, read when called so tests can set them first. */
export interface AppConfig {
  jwtSecret: string;
  jwtExpiresIn: string;
  bcryptRounds: number;
  /** Websites allowed to call the API from a browser. Undefined (development only) allows any. */
  corsOrigins: string[] | undefined;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  if (!env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not set. Copy .env.example to .env and fill it in.');
  }
  const corsOrigins = parseList(env.CORS_ORIGIN);
  if (env.NODE_ENV === 'production' && !corsOrigins) {
    throw new Error('CORS_ORIGIN is not set. In production, list the frontend URL(s) allowed to call the API.');
  }
  return {
    jwtSecret: env.JWT_SECRET,
    jwtExpiresIn: env.JWT_EXPIRES_IN ?? '1d',
    bcryptRounds: Number(env.BCRYPT_ROUNDS) || 10,
    corsOrigins,
  };
}

/** "a, b," -> ['a', 'b']; blank or missing -> undefined. */
function parseList(value: string | undefined): string[] | undefined {
  const items = (value ?? '').split(',').map((item) => item.trim()).filter(Boolean);
  return items.length > 0 ? items : undefined;
}
