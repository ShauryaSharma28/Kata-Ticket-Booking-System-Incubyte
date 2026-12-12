import type { ReactElement } from 'react';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { AuthProvider } from '../auth/AuthContext';
import { SESSION_KEY, type Session } from '../auth/sessionStorage';
import { ToastProvider } from '../components/ui/Toast';

export const userSession: Session = {
  token: 'user-token',
  user: { id: 'u1', name: 'Asha Rao', email: 'asha@example.com', role: 'USER' },
};

export const adminSession: Session = {
  token: 'admin-token',
  user: { id: 'a1', name: 'Admin', email: 'admin@eventbooking.local', role: 'ADMIN' },
};

/** Renders UI inside the same providers the real app uses, starting at `route`. */
export function renderWithProviders(ui: ReactElement, options: { route?: string; session?: Session } = {}) {
  if (options.session) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(options.session));
  }
  return {
    user: userEvent.setup(),
    ...render(
      <MemoryRouter initialEntries={[options.route ?? '/']}>
        <ToastProvider>
          <AuthProvider>{ui}</AuthProvider>
        </ToastProvider>
      </MemoryRouter>,
    ),
  };
}
