import { fireEvent, screen, within } from '@testing-library/react';
import { Route, Routes } from 'react-router';
import { CreateEventPage } from './CreateEventPage';
import * as eventsApi from '../../api/eventsApi';
import { apiError } from '../../test/apiErrors';
import { makeEvent } from '../../test/fixtures';
import { adminSession, renderWithProviders } from '../../test/render';

vi.mock('../../api/eventsApi');

function renderCreate() {
  return renderWithProviders(
    <Routes>
      <Route path="/admin/events/new" element={<CreateEventPage />} />
      <Route path="/admin" element={<h1>Admin events</h1>} />
    </Routes>,
    { route: '/admin/events/new', session: adminSession },
  );
}

async function fillForm(user: ReturnType<typeof renderCreate>['user']) {
  await user.type(screen.getByLabelText('Event code'), 'JAZZ-27');
  await user.type(screen.getByLabelText('Event name'), 'Jazz Night');
  await user.type(screen.getByLabelText('Venue'), 'Blue Hall');
  await user.selectOptions(screen.getByLabelText('Category'), 'concert');
  fireEvent.change(screen.getByLabelText('Date and time'), { target: { value: '2027-01-15T19:00' } });
  await user.type(screen.getByLabelText('Ticket price (₹)'), '499');
  await user.type(screen.getByLabelText('Seats available'), '120');
}

describe('CreateEventPage', () => {
  it('creates the event and returns to the admin list', async () => {
    vi.mocked(eventsApi.createEvent).mockResolvedValue(makeEvent({ name: 'Jazz Night' }));
    const { user } = renderCreate();

    await fillForm(user);
    await user.click(screen.getByRole('button', { name: 'Create event' }));

    expect(eventsApi.createEvent).toHaveBeenCalledWith({
      code: 'JAZZ-27',
      name: 'Jazz Night',
      venue: 'Blue Hall',
      category: 'concert',
      dateTime: new Date('2027-01-15T19:00').toISOString(),
      ticketPrice: 499,
      seatsAvailable: 120,
    });
    expect(await screen.findByRole('heading', { name: 'Admin events' })).toBeInTheDocument();
    expect(screen.getByText('Jazz Night was created.')).toBeInTheDocument();
  });

  it('previews the event card while typing', async () => {
    const { user } = renderCreate();

    await user.type(screen.getByLabelText('Event name'), 'Jazz Night');

    expect(within(screen.getByRole('region', { name: 'Live preview' })).getByText('Jazz Night')).toBeInTheDocument();
  });

  it('shows validation messages from the API next to the right field', async () => {
    vi.mocked(eventsApi.createEvent).mockRejectedValue(
      apiError(400, { message: 'Invalid request', details: [{ field: 'code', message: 'Code must be 3-30 letters, digits or hyphens' }] }),
    );
    const { user } = renderCreate();

    await fillForm(user);
    await user.click(screen.getByRole('button', { name: 'Create event' }));

    expect(await screen.findByText('Code must be 3-30 letters, digits or hyphens')).toBeInTheDocument();
    expect(screen.getByLabelText('Event code')).toHaveAttribute('aria-invalid', 'true');
  });

  it('explains when the event code is already taken', async () => {
    vi.mocked(eventsApi.createEvent).mockRejectedValue(apiError(409, { message: 'An event with code JAZZ-27 already exists' }));
    const { user } = renderCreate();

    await fillForm(user);
    await user.click(screen.getByRole('button', { name: 'Create event' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('An event with code JAZZ-27 already exists');
  });

  it("clears a field's error as soon as the admin edits that field", async () => {
    vi.mocked(eventsApi.createEvent).mockRejectedValue(
      apiError(400, { message: 'Invalid request', details: [{ field: 'name', message: 'Name is required' }] }),
    );
    const { user } = renderCreate();

    await user.click(screen.getByRole('button', { name: 'Create event' }));
    expect(await screen.findByText('Name is required')).toBeInTheDocument();
    await user.type(screen.getByLabelText('Event name'), 'J');

    expect(screen.queryByText('Name is required')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Event name')).not.toHaveAttribute('aria-invalid');
  });
});
