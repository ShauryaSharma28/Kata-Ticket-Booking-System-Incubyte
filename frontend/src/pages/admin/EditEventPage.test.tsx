import { screen } from '@testing-library/react';
import { Route, Routes } from 'react-router';
import { EditEventPage } from './EditEventPage';
import * as eventsApi from '../../api/eventsApi';
import { apiError } from '../../test/apiErrors';
import { makeEvent } from '../../test/fixtures';
import { adminSession, renderWithProviders } from '../../test/render';

vi.mock('../../api/eventsApi');

function renderEdit() {
  return renderWithProviders(
    <Routes>
      <Route path="/admin/events/:id/edit" element={<EditEventPage />} />
      <Route path="/admin" element={<h1>Admin events</h1>} />
    </Routes>,
    { route: '/admin/events/e1/edit', session: adminSession },
  );
}

describe('EditEventPage', () => {
  it('fills the form with the current details; seats are changed with Add seats instead', async () => {
    vi.mocked(eventsApi.getEvent).mockResolvedValue(makeEvent({ id: 'e1', name: 'Neon Skyline Live', venue: 'Aurora Arena' }));
    renderEdit();

    expect(await screen.findByLabelText('Event name')).toHaveValue('Neon Skyline Live');
    expect(screen.getByLabelText('Venue')).toHaveValue('Aurora Arena');
    expect(screen.queryByLabelText('Seats available')).not.toBeInTheDocument();
    expect(screen.getByText(/use add seats/i)).toBeInTheDocument();
    expect(eventsApi.getEvent).toHaveBeenCalledWith('e1');
  });

  it('saves the changes and returns to the admin list', async () => {
    vi.mocked(eventsApi.getEvent).mockResolvedValue(makeEvent({ id: 'e1', name: 'Neon Skyline Live' }));
    vi.mocked(eventsApi.updateEvent).mockResolvedValue(makeEvent({ id: 'e1', name: 'Neon Skyline Reloaded' }));
    const { user } = renderEdit();
    const name = await screen.findByLabelText('Event name');

    await user.clear(name);
    await user.type(name, 'Neon Skyline Reloaded');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(eventsApi.updateEvent).toHaveBeenCalledWith('e1', expect.objectContaining({ name: 'Neon Skyline Reloaded', code: 'NEON-SKYLINE' }));
    expect(vi.mocked(eventsApi.updateEvent).mock.calls[0][1]).not.toHaveProperty('seatsAvailable');
    expect(await screen.findByRole('heading', { name: 'Admin events' })).toBeInTheDocument();
    expect(screen.getByText('Neon Skyline Reloaded was updated.')).toBeInTheDocument();
  });

  it('shows a not-found state for an unknown event', async () => {
    vi.mocked(eventsApi.getEvent).mockRejectedValue(apiError(404, { message: 'Event not found' }));
    renderEdit();

    expect(await screen.findByRole('heading', { name: 'Event not found' })).toBeInTheDocument();
  });
});
