import { screen, within } from '@testing-library/react';
import { Route, Routes, useLocation } from 'react-router';
import { DiscoverPage } from './DiscoverPage';
import * as bookingsApi from '../api/bookingsApi';
import * as eventsApi from '../api/eventsApi';
import { apiError } from '../test/apiErrors';
import { makeBooking, makeEvent } from '../test/fixtures';
import { renderWithProviders, userSession } from '../test/render';

vi.mock('../api/eventsApi');
vi.mock('../api/bookingsApi');

function ConfirmationProbe() {
  const { state } = useLocation();
  return <h1>Confirmation for {state?.booking?.tickets} tickets</h1>;
}

function renderDiscover(route = '/') {
  return renderWithProviders(
    <Routes>
      <Route path="/" element={<DiscoverPage />} />
      <Route path="/booking-confirmed" element={<ConfirmationProbe />} />
    </Routes>,
    { route, session: userSession },
  );
}

const neon = makeEvent({ id: 'e1', name: 'Neon Skyline Live' });
const derby = makeEvent({ id: 'e2', name: 'City Derby Night', category: 'sports', venue: 'Central Stadium' });

describe('DiscoverPage', () => {
  it('shows upcoming events from the API', async () => {
    vi.mocked(eventsApi.listUpcomingEvents).mockResolvedValue([neon, derby]);
    renderDiscover();

    expect(screen.getByRole('status', { name: 'Loading events' })).toBeInTheDocument();
    expect(await screen.findByRole('article', { name: 'Neon Skyline Live' })).toBeInTheDocument();
    expect(screen.getByRole('article', { name: 'City Derby Night' })).toBeInTheDocument();
    expect(eventsApi.searchEvents).not.toHaveBeenCalled();
  });

  it('features the next event in the hero', async () => {
    vi.mocked(eventsApi.listUpcomingEvents).mockResolvedValue([neon, derby]);
    renderDiscover();

    const hero = await screen.findByRole('region', { name: 'Featured event' });
    expect(within(hero).getByRole('heading', { name: 'Neon Skyline Live' })).toBeInTheDocument();
    expect(within(hero).getByRole('link', { name: /get tickets/i })).toHaveAttribute('href', '/events/e1');
  });

  it('filters by category when a category is picked', async () => {
    vi.mocked(eventsApi.listUpcomingEvents).mockResolvedValue([neon, derby]);
    vi.mocked(eventsApi.searchEvents).mockResolvedValue([derby]);
    const { user } = renderDiscover();
    await screen.findByRole('article', { name: 'Neon Skyline Live' });

    await user.click(screen.getByRole('button', { name: 'Sports' }));

    expect(await screen.findByRole('button', { name: 'Sports', pressed: true })).toBeInTheDocument();
    expect(eventsApi.searchEvents).toHaveBeenLastCalledWith({ category: 'sports' });
    expect(await screen.findByRole('article', { name: 'City Derby Night' })).toBeInTheDocument();
    expect(screen.queryByRole('article', { name: 'Neon Skyline Live' })).not.toBeInTheDocument();
  });

  it('searches by event name', async () => {
    vi.mocked(eventsApi.listUpcomingEvents).mockResolvedValue([neon]);
    vi.mocked(eventsApi.searchEvents).mockResolvedValue([]);
    const { user } = renderDiscover();

    await user.type(screen.getByRole('searchbox', { name: 'Search events' }), 'jazz{Enter}');

    expect(eventsApi.searchEvents).toHaveBeenLastCalledWith({ name: 'jazz' });
  });

  it('applies venue, date and price filters', async () => {
    vi.mocked(eventsApi.listUpcomingEvents).mockResolvedValue([neon]);
    vi.mocked(eventsApi.searchEvents).mockResolvedValue([neon]);
    const { user } = renderDiscover();

    await user.click(screen.getByRole('button', { name: /filters/i }));
    await user.type(screen.getByLabelText('Venue'), 'Arena');
    await user.type(screen.getByLabelText('From date'), '2027-01-01');
    await user.type(screen.getByLabelText('To date'), '2027-03-31');
    await user.type(screen.getByLabelText('Min price'), '500');
    await user.type(screen.getByLabelText('Max price'), '3000');
    await user.click(screen.getByRole('button', { name: 'Apply filters' }));

    expect(eventsApi.searchEvents).toHaveBeenLastCalledWith({
      venue: 'Arena',
      from: '2027-01-01',
      to: '2027-03-31',
      minPrice: '500',
      maxPrice: '3000',
    });
  });

  it('reads filters from the URL, so a filtered view can be shared', async () => {
    vi.mocked(eventsApi.searchEvents).mockResolvedValue([derby]);
    renderDiscover('/?category=sports&maxPrice=2000');

    expect(await screen.findByRole('article', { name: 'City Derby Night' })).toBeInTheDocument();
    expect(eventsApi.searchEvents).toHaveBeenCalledWith({ category: 'sports', maxPrice: '2000' });
    expect(screen.getByRole('button', { name: 'Sports', pressed: true })).toBeInTheDocument();
  });

  it('explains when no events match and lets the user clear the filters', async () => {
    vi.mocked(eventsApi.searchEvents).mockResolvedValue([]);
    vi.mocked(eventsApi.listUpcomingEvents).mockResolvedValue([neon]);
    const { user } = renderDiscover('/?name=nothing');

    expect(await screen.findByText('No events match your search')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Clear filters' }));

    expect(await screen.findByRole('article', { name: 'Neon Skyline Live' })).toBeInTheDocument();
  });

  it('shows an empty state when there are no upcoming events at all', async () => {
    vi.mocked(eventsApi.listUpcomingEvents).mockResolvedValue([]);
    renderDiscover();

    expect(await screen.findByText('No upcoming events yet')).toBeInTheDocument();
  });

  it('shows the error and retries when loading fails', async () => {
    vi.mocked(eventsApi.listUpcomingEvents)
      .mockRejectedValueOnce(apiError(500, { message: 'Something went wrong' }))
      .mockResolvedValueOnce([neon]);
    const { user } = renderDiscover();

    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong');
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByRole('article', { name: 'Neon Skyline Live' })).toBeInTheDocument();
  });

  it('shows the validation message when a filter is rejected by the API', async () => {
    vi.mocked(eventsApi.searchEvents).mockRejectedValue(
      apiError(400, { message: 'Invalid request', details: [{ field: 'to', message: '"to" must not be before "from"' }] }),
    );
    renderDiscover('/?from=2027-05-01&to=2027-01-01');

    expect(await screen.findByRole('alert')).toHaveTextContent('"to" must not be before "from"');
  });

  it('books tickets straight from the event list', async () => {
    vi.mocked(eventsApi.listUpcomingEvents).mockResolvedValue([neon, derby]);
    vi.mocked(bookingsApi.bookTickets).mockResolvedValue(makeBooking({ tickets: 2 }));
    const { user } = renderDiscover();
    const card = await screen.findByRole('article', { name: 'City Derby Night' });

    await user.click(within(card).getByRole('button', { name: 'Book tickets for City Derby Night' }));
    const dialog = screen.getByRole('dialog', { name: 'City Derby Night' });
    await user.click(within(dialog).getByRole('button', { name: 'More tickets' }));
    await user.click(within(dialog).getByRole('button', { name: 'Book 2 tickets' }));

    expect(bookingsApi.bookTickets).toHaveBeenCalledWith('e2', 2);
    expect(await screen.findByRole('heading', { name: 'Confirmation for 2 tickets' })).toBeInTheDocument();
  });

  it('closes the booking dialog without booking', async () => {
    vi.mocked(eventsApi.listUpcomingEvents).mockResolvedValue([neon]);
    const { user } = renderDiscover();
    const card = await screen.findByRole('article', { name: 'Neon Skyline Live' });

    await user.click(within(card).getByRole('button', { name: 'Book tickets for Neon Skyline Live' }));
    await user.click(screen.getByRole('button', { name: 'Close' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(bookingsApi.bookTickets).not.toHaveBeenCalled();
  });

  it('shows why a quick booking failed and refreshes that event', async () => {
    vi.mocked(eventsApi.listUpcomingEvents).mockResolvedValue([makeEvent({ id: 'e1', name: 'Neon Skyline Live', seatsAvailable: 5 })]);
    vi.mocked(eventsApi.getEvent).mockResolvedValue(makeEvent({ id: 'e1', name: 'Neon Skyline Live', seatsAvailable: 1 }));
    vi.mocked(bookingsApi.bookTickets).mockRejectedValue(apiError(409, { message: 'Only 1 seat left' }));
    const { user } = renderDiscover();
    const card = await screen.findByRole('article', { name: 'Neon Skyline Live' });

    await user.click(within(card).getByRole('button', { name: 'Book tickets for Neon Skyline Live' }));
    const dialog = screen.getByRole('dialog', { name: 'Neon Skyline Live' });
    await user.click(within(dialog).getByRole('button', { name: 'More tickets' }));
    await user.click(within(dialog).getByRole('button', { name: 'Book 2 tickets' }));

    expect(await within(dialog).findByRole('alert')).toHaveTextContent('Only 1 seat left');
    expect(eventsApi.getEvent).toHaveBeenCalledWith('e1');
    expect(await within(dialog).findByText('Only 1 left')).toBeInTheDocument();
  });
});
