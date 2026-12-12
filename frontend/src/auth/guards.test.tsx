import { screen } from '@testing-library/react';
import { Route, Routes } from 'react-router';
import { RequireAdmin, RequireAuth } from './guards';
import { adminSession, renderWithProviders, userSession } from '../test/render';

function renderRoutes(route: string, session?: typeof userSession) {
  return renderWithProviders(
    <Routes>
      <Route path="/" element={<h1>Home page</h1>} />
      <Route path="/login" element={<h1>Login page</h1>} />
      <Route element={<RequireAuth />}>
        <Route path="/bookings" element={<h1>My bookings page</h1>} />
      </Route>
      <Route element={<RequireAdmin />}>
        <Route path="/admin" element={<h1>Admin page</h1>} />
      </Route>
    </Routes>,
    { route, session },
  );
}

describe('route guards', () => {
  it('sends logged-out visitors to the login page', () => {
    renderRoutes('/bookings');

    expect(screen.getByRole('heading', { name: 'Login page' })).toBeInTheDocument();
  });

  it('lets logged-in users through', () => {
    renderRoutes('/bookings', userSession);

    expect(screen.getByRole('heading', { name: 'My bookings page' })).toBeInTheDocument();
  });

  it('keeps regular users out of admin pages', () => {
    renderRoutes('/admin', userSession);

    expect(screen.queryByRole('heading', { name: 'Admin page' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Home page' })).toBeInTheDocument();
  });

  it('lets admins into admin pages', () => {
    renderRoutes('/admin', adminSession);

    expect(screen.getByRole('heading', { name: 'Admin page' })).toBeInTheDocument();
  });
});
