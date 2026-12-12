import { screen } from '@testing-library/react';
import { Route, Routes } from 'react-router';
import { RegisterPage } from './RegisterPage';
import * as authApi from '../api/authApi';
import { apiError } from '../test/apiErrors';
import { renderWithProviders, userSession } from '../test/render';

vi.mock('../api/authApi');

function renderRegister() {
  return renderWithProviders(
    <Routes>
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/" element={<h1>Home page</h1>} />
    </Routes>,
    { route: '/register' },
  );
}

async function fillAndSubmit(user: ReturnType<typeof renderRegister>['user'], password = 'secret123') {
  await user.type(screen.getByLabelText('Full name'), 'Asha Rao');
  await user.type(screen.getByLabelText('Email'), 'asha@example.com');
  await user.type(screen.getByLabelText('Password'), password);
  await user.click(screen.getByRole('button', { name: 'Create account' }));
}

describe('RegisterPage', () => {
  it('creates the account, logs the user in and goes home', async () => {
    vi.mocked(authApi.register).mockResolvedValue(userSession);
    const { user } = renderRegister();

    await fillAndSubmit(user);

    expect(await screen.findByRole('heading', { name: 'Home page' })).toBeInTheDocument();
    expect(authApi.register).toHaveBeenCalledWith({ name: 'Asha Rao', email: 'asha@example.com', password: 'secret123' });
  });

  it('shows validation messages from the API next to the right field', async () => {
    vi.mocked(authApi.register).mockRejectedValue(
      apiError(400, {
        message: 'Invalid request',
        details: [{ field: 'password', message: 'Password must be at least 8 characters' }],
      }),
    );
    const { user } = renderRegister();

    await fillAndSubmit(user, 'short');

    expect(await screen.findByText('Password must be at least 8 characters')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toHaveAttribute('aria-invalid', 'true');
  });

  it('shows a clear message when the email is already registered', async () => {
    vi.mocked(authApi.register).mockRejectedValue(
      apiError(409, { message: 'An account with this email already exists' }),
    );
    const { user } = renderRegister();

    await fillAndSubmit(user);

    expect(await screen.findByRole('alert')).toHaveTextContent('An account with this email already exists');
  });
});
