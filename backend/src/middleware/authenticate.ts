import type { NextFunction, Request, Response } from 'express';
import { UnauthorizedError } from '../errors/httpErrors';
import type { TokenService } from '../services/tokenService';

/**
 * Requires an "Authorization: Bearer <token>" header. A valid token's
 * claims are placed on req.user; anything else is rejected with 401.
 */
export function authenticate(tokens: TokenService) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const [scheme, token] = (req.headers.authorization ?? '').split(' ');
    if (scheme !== 'Bearer' || !token) {
      throw new UnauthorizedError();
    }
    req.user = tokens.verify(token);
    next();
  };
}
