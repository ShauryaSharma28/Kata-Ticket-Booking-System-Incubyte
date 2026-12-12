import jwt, { type SignOptions } from 'jsonwebtoken';
import type { Role } from '../domain/user';
import { UnauthorizedError } from '../errors/httpErrors';
import type { AuthTokenPayload, TokenService } from './tokenService';

/** Signed JSON Web Tokens (HS256). The user id goes in the standard "sub" claim. */
export class JwtTokenService implements TokenService {
  constructor(
    private readonly secret: string,
    private readonly expiresIn: string,
  ) {}

  sign(payload: AuthTokenPayload): string {
    return jwt.sign({ role: payload.role }, this.secret, {
      subject: payload.userId,
      expiresIn: this.expiresIn as SignOptions['expiresIn'],
      algorithm: 'HS256',
    });
  }

  verify(token: string): AuthTokenPayload {
    try {
      const claims = jwt.verify(token, this.secret, { algorithms: ['HS256'] }) as jwt.JwtPayload;
      if (typeof claims.sub !== 'string' || (claims.role !== 'USER' && claims.role !== 'ADMIN')) {
        throw new Error('Token is missing required claims');
      }
      return { userId: claims.sub, role: claims.role as Role };
    } catch {
      throw new UnauthorizedError('Invalid or expired token');
    }
  }
}
