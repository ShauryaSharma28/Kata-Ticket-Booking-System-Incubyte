import type { User } from '../api/types';

/** What we remember about a logged-in user between page loads. */
export interface Session {
  token: string;
  user: User;
}

export const SESSION_KEY = 'eventra.session';

/**
 * The session lives in localStorage so a refresh keeps the user logged in.
 * Trade-off: any script on the page could read it, so the app never renders
 * untrusted HTML, and tokens expire on the server after a day.
 */
export function readSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

export function writeSession(session: Session): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY);
}
