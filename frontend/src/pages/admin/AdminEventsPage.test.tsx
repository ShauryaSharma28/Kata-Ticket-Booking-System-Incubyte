import { screen, within } from '@testing-library/react';
import { Route, Routes } from 'react-router';
import { AdminEventsPage } from './AdminEventsPage';
import * as eventsApi from '../../api/eventsApi';
import { apiError } from '../../test/apiErrors';
import { makeEvent } from '../../test/fixtures';
import { adminSession, renderWithProviders } from '../../test/render';

vi.mock('../../api/eventsApi');

const neon = makeEvent({ id: 'e1', name: 'Neon Skyline Live', seatsAvailable: 420 });
const derby = makeEvent({ id: 'e2', name: 'City Derby Night', code: 'CITY-DERBY', category: 'sports', seatsAvailable: 0 });

function renderAdmin() {
  return renderWithProviders(
    <Routes>
      <Route path="/admin" element={<AdminEventsPage />} />
    </Routes>,
    { route: '/admin', session: adminSession },
  );
}

describe('AdminEventsPage', () => {
  it('lists events with links to edit them and a summary', async () => {
    vi.mocked(eventsApi.listUpcomingEvents).mockResolvedValue([neon, derby]);
    renderAdmin();

    const row = await screen.findByRole('row', { name: /Neon Skyline Live/ });
    expect(within(row).getByRole('link', { name: 'Edit Neon Skyline Live' })).toHaveAttribute('href', '/admin/events/e1/edit');
    expect(screen.getByRole('row', { name: /City Derby Night/ })).toHaveTextContent('Sold out');
    expect(screen.getByRole('link', { name: /new event/i })).toHaveAttribute('href', '/admin/events/new');
    expect(screen.getByText('Upcoming events').parentElement).toHaveTextContent('2');
    expect(screen.getByText('Sold out events').parentElement).toHaveTextContent('1');
  });

  it('adds seats to an event', async () => {
    vi.mocked(eventsApi.listUpcomingEvents).mockResolvedValue([neon]);
    vi.mocked(eventsApi.addSeats).mockResolvedValue({ ...neon, seatsAvailable: 470 });
    const { user } = renderAdmin();
    const row = await screen.findByRole('row', { name: /Neon Skyline Live/ });

    await user.click(within(row).getByRole('button', { name: 'Add seats to Neon Skyline Live' }));
    const dialog = screen.getByRole('dialog', { name: 'Add seats' });
    await user.type(within(dialog).getByLabelText('Seats to add'), '50');
    await user.click(within(dialog).getByRole('button', { name: 'Add seats' }));

    expect(eventsApi.addSeats).toHaveBeenCalledWith('e1', 50);
    expect(await screen.findByText('Added 50 seats to Neon Skyline Live.')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('row', { name: /Neon Skyline Live/ })).toHaveTextContent('470');
  });

  it('shows the API message when the seats are not accepted', async () => {
    vi.mocked(eventsApi.listUpcomingEvents).mockResolvedValue([neon]);
    vi.mocked(eventsApi.addSeats).mockRejectedValue(
      apiError(400, { message: 'Invalid request', details: [{ field: 'seats', message: 'Add at least 1 seat' }] }),
    );
    const { user } = renderAdmin();
    const row = await screen.findByRole('row', { name: /Neon Skyline Live/ });

    await user.click(within(row).getByRole('button', { name: 'Add seats to Neon Skyline Live' }));
    const dialog = screen.getByRole('dialog', { name: 'Add seats' });
    await user.type(within(dialog).getByLabelText('Seats to add'), '0');
    await user.click(within(dialog).getByRole('button', { name: 'Add seats' }));

    expect(await within(dialog).findByText('Add at least 1 seat')).toBeInTheDocument();
  });

  it('deletes an event after confirmation', async () => {
    vi.mocked(eventsApi.listUpcomingEvents).mockResolvedValue([neon, derby]);
    vi.mocked(eventsApi.deleteEvent).mockResolvedValue();
    const { user } = renderAdmin();
    const row = await screen.findByRole('row', { name: /City Derby Night/ });

    await user.click(within(row).getByRole('button', { name: 'Delete City Derby Night' }));
    const dialog = screen.getByRole('dialog', { name: 'Delete this event?' });
    await user.click(within(dialog).getByRole('button', { name: 'Yes, delete event' }));

    expect(eventsApi.deleteEvent).toHaveBeenCalledWith('e2');
    expect(await screen.findByText('City Derby Night was deleted.')).toBeInTheDocument();
    expect(screen.queryByRole('row', { name: /City Derby Night/ })).not.toBeInTheDocument();
  });

  it('keeps an event the API refuses to delete and says why', async () => {
    vi.mocked(eventsApi.listUpcomingEvents).mockResolvedValue([neon]);
    vi.mocked(eventsApi.deleteEvent).mockRejectedValue(apiError(409, { message: 'Cannot delete an event that has bookings' }));
    const { user } = renderAdmin();
    const row = await screen.findByRole('row', { name: /Neon Skyline Live/ });

    await user.click(within(row).getByRole('button', { name: 'Delete Neon Skyline Live' }));
    await user.click(screen.getByRole('button', { name: 'Yes, delete event' }));

    expect(await screen.findByText('Cannot delete an event that has bookings')).toBeInTheDocument();
    expect(screen.getByRole('row', { name: /Neon Skyline Live/ })).toBeInTheDocument();
  });

  it('invites the admin to create the first event', async () => {
    vi.mocked(eventsApi.listUpcomingEvents).mockResolvedValue([]);
    renderAdmin();

    expect(await screen.findByText('No upcoming events')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /create an event/i })).toHaveAttribute('href', '/admin/events/new');
  });

  it('shows the error and retries when loading fails', async () => {
    vi.mocked(eventsApi.listUpcomingEvents)
      .mockRejectedValueOnce(apiError(500, { message: 'Something went wrong' }))
      .mockResolvedValueOnce([neon]);
    const { user } = renderAdmin();

    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong');
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByRole('row', { name: /Neon Skyline Live/ })).toBeInTheDocument();
  });
});
