import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { AuthProvider, useAuth } from './AuthContext';
import { SESSION_KEY } from './sessionStorage';
import * as authApi from '../api/authApi';
import { adminSession, userSession } from '../test/render';

vi.mock('../api/authApi');

const wrapper = ({ children }: { children: ReactNode }) => <AuthProvider>{children}</AuthProvider>;

describe('AuthProvider', () => {
  it('starts logged out when nothing is stored', () => {
    const { result } = renderHook(() => useAuth(), { wrapper });

    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
  });

  it('restores a saved session on load', () => {
    localStorage.setItem(SESSION_KEY, JSON.stringify(adminSession));

    const { result } = renderHook(() => useAuth(), { wrapper });

    expect(result.current.user?.email).toBe('admin@eventbooking.local');
    expect(result.current.isAdmin).toBe(true);
  });

  it('logs in, keeps the session across reloads, and logs out', async () => {
    vi.mocked(authApi.login).mockResolvedValue(userSession);
    const { result } = renderHook(() => useAuth(), { wrapper });

    await act(() => result.current.login('asha@example.com', 'secret123'));

    expect(authApi.login).toHaveBeenCalledWith({ email: 'asha@example.com', password: 'secret123' });
    expect(result.current.user?.name).toBe('Asha Rao');
    expect(JSON.parse(localStorage.getItem(SESSION_KEY)!)).toEqual(userSession);

    act(() => result.current.logout());

    expect(result.current.user).toBeNull();
    expect(localStorage.getItem(SESSION_KEY)).toBeNull();
  });

  it('logs out when the API reports the session has expired', async () => {
    localStorage.setItem(SESSION_KEY, JSON.stringify(userSession));
    const { result } = renderHook(() => useAuth(), { wrapper });

    act(() => window.dispatchEvent(new Event('eventra:session-expired')));

    await waitFor(() => expect(result.current.user).toBeNull());
  });
});
