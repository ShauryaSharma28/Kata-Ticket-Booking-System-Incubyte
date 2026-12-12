import type { AuthTokenPayload } from '../services/tokenService';

declare global {
  namespace Express {
    interface Request {
      /** Set by the authenticate middleware once the access token is verified. */
      user?: AuthTokenPayload;
    }
  }
}

export {};
