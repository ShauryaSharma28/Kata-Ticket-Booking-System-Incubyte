import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { App } from './App';
import * as eventsApi from './api/eventsApi';
import { SESSION_KEY } from './auth/sessionStorage';
import { makeEvent } from './test/fixtures';
import { userSession } from './test/render';

vi.mock('./api/eventsApi');

function renderApp(route: string) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <App />
    </MemoryRouter>,
  );
}

describe('App routing', () => {
  it('shows the landing page to visitors', () => {
    renderApp('/');

    expect(screen.getByRole('heading', { level: 1, name: /your events/i })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /get started/i })[0]).toHaveAttribute('href', '/register');
  });

  it('shows event discovery to logged-in users, with their name in the navigation', async () => {
    localStorage.setItem(SESSION_KEY, JSON.stringify(userSession));
    vi.mocked(eventsApi.listUpcomingEvents).mockResolvedValue([makeEvent()]);
    renderApp('/');

    expect(await screen.findByRole('article', { name: 'Neon Skyline Live' })).toBeInTheDocument();
    expect(screen.getByRole('navigation')).toHaveTextContent('Asha');
  });

  it('links logged-in users to My Bookings', async () => {
    localStorage.setItem(SESSION_KEY, JSON.stringify(userSession));
    vi.mocked(eventsApi.listUpcomingEvents).mockResolvedValue([]);
    renderApp('/');

    expect(await screen.findByRole('link', { name: 'My Bookings' })).toHaveAttribute('href', '/bookings');
  });

  it('asks visitors to log in before viewing their bookings', () => {
    renderApp('/bookings');

    expect(screen.getByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
  });

  it('asks visitors to log in before viewing an event', () => {
    renderApp('/events/e1');

    expect(screen.getByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
  });

  it('logs out from the navigation', async () => {
    localStorage.setItem(SESSION_KEY, JSON.stringify(userSession));
    vi.mocked(eventsApi.listUpcomingEvents).mockResolvedValue([]);
    renderApp('/');

    (await screen.findByRole('button', { name: 'Log out' })).click();

    expect(await screen.findByRole('heading', { level: 1, name: /your events/i })).toBeInTheDocument();
    expect(localStorage.getItem(SESSION_KEY)).toBeNull();
  });
});
