/** The two kinds of account. Only ADMIN may manage events and seats. */
export type Role = 'USER' | 'ADMIN';

/** A user as stored in the database. */
export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  createdAt: Date;
}

/** The fields needed to create a user; id, role and timestamps get defaults. */
export interface NewUser {
  name: string;
  email: string;
  passwordHash: string;
  role?: Role;
}

/** What the API is allowed to reveal about a user (no password hash). */
export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export function toPublicUser(user: User): PublicUser {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

/** Emails are compared case-insensitively, so they are always stored trimmed and lower-case. */
export function normaliseEmail(email: string): string {
  return email.trim().toLowerCase();
}
