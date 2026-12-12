import type { Role } from '../domain/user';

/** The claims carried inside an access token. */
export interface AuthTokenPayload {
  userId: string;
  role: Role;
}

/** Issues and checks access tokens. verify() throws UnauthorizedError for bad or expired tokens. */
export interface TokenService {
  sign(payload: AuthTokenPayload): string;
  verify(token: string): AuthTokenPayload;
}
