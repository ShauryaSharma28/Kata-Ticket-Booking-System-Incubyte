import { screen } from '@testing-library/react';
import { Route, Routes } from 'react-router';
import { LoginPage } from './LoginPage';
import * as authApi from '../api/authApi';
import { apiError } from '../test/apiErrors';
import { renderWithProviders, userSession } from '../test/render';

vi.mock('../api/authApi');

function renderLogin(route = '/login') {
  return renderWithProviders(
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<h1>Home page</h1>} />
      <Route path="/bookings" element={<h1>My bookings page</h1>} />
    </Routes>,
    { route },
  );
}

describe('LoginPage', () => {
  it('logs the user in and goes to the home page', async () => {
    vi.mocked(authApi.login).mockResolvedValue(userSession);
    const { user } = renderLogin();

    await user.type(screen.getByLabelText('Email'), 'asha@example.com');
    await user.type(screen.getByLabelText('Password'), 'secret123');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByRole('heading', { name: 'Home page' })).toBeInTheDocument();
    expect(authApi.login).toHaveBeenCalledWith({ email: 'asha@example.com', password: 'secret123' });
  });

  it('returns to the page the user originally wanted', async () => {
    vi.mocked(authApi.login).mockResolvedValue(userSession);
    const { user } = renderLogin('/login?redirect=/bookings');

    await user.type(screen.getByLabelText('Email'), 'asha@example.com');
    await user.type(screen.getByLabelText('Password'), 'secret123');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByRole('heading', { name: 'My bookings page' })).toBeInTheDocument();
  });

  it('shows the error from the API when the credentials are wrong', async () => {
    vi.mocked(authApi.login).mockRejectedValue(apiError(401, { message: 'Invalid email or password' }));
    const { user } = renderLogin();

    await user.type(screen.getByLabelText('Email'), 'asha@example.com');
    await user.type(screen.getByLabelText('Password'), 'wrong-pass');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
    expect(screen.queryByRole('heading', { name: 'Home page' })).not.toBeInTheDocument();
  });

  it('links to the registration page', () => {
    renderLogin();

    expect(screen.getByRole('link', { name: /create an account/i })).toHaveAttribute('href', '/register');
  });
});
