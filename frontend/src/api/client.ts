import axios from 'axios';
import { readSession } from '../auth/sessionStorage';

/** Fired when the API rejects our token, so the auth layer can log the user out. */
export const SESSION_EXPIRED_EVENT = 'eventra:session-expired';

/**
 * One configured HTTP client for the whole app. In development Vite proxies
 * /api to the backend; in production VITE_API_URL points at the deployed API.
 */
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
  const session = readSession();
  if (session) {
    config.headers.Authorization = `Bearer ${session.token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const sentToken = Boolean(error.config?.headers?.Authorization);
    if (error.response?.status === 401 && sentToken) {
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    }
    return Promise.reject(error);
  },
);
