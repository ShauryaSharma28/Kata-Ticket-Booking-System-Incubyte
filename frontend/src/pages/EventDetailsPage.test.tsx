import { screen } from '@testing-library/react';
import { Route, Routes, useLocation } from 'react-router';
import { EventDetailsPage } from './EventDetailsPage';
import * as bookingsApi from '../api/bookingsApi';
import * as eventsApi from '../api/eventsApi';
import { apiError } from '../test/apiErrors';
import { daysFromNow, makeBooking, makeEvent } from '../test/fixtures';
import { renderWithProviders, userSession } from '../test/render';

vi.mock('../api/eventsApi');
vi.mock('../api/bookingsApi');

function ConfirmationProbe() {
  const { state } = useLocation();
  return <h1>Confirmation for {state?.booking?.tickets} tickets</h1>;
}

function renderDetails() {
  return renderWithProviders(
    <Routes>
      <Route path="/events/:id" element={<EventDetailsPage />} />
      <Route path="/booking-confirmed" element={<ConfirmationProbe />} />
    </Routes>,
    { route: '/events/e1', session: userSession },
  );
}

describe('EventDetailsPage', () => {
  it('shows the event details', async () => {
    vi.mocked(eventsApi.getEvent).mockResolvedValue(makeEvent({ name: 'Neon Skyline Live', venue: 'Aurora Arena', ticketPrice: 2499 }));
    renderDetails();

    expect(await screen.findByRole('heading', { level: 1, name: 'Neon Skyline Live' })).toBeInTheDocument();
    expect(screen.getAllByText('Aurora Arena').length).toBeGreaterThan(0);
    expect(screen.getByText('420 seats left')).toBeInTheDocument();
    expect(eventsApi.getEvent).toHaveBeenCalledWith('e1');
  });

  it('updates the total as the ticket quantity changes, within the seats available', async () => {
    vi.mocked(eventsApi.getEvent).mockResolvedValue(makeEvent({ ticketPrice: 2499, seatsAvailable: 2 }));
    const { user } = renderDetails();
    await screen.findByRole('heading', { level: 1 });

    expect(screen.getByLabelText('Tickets selected')).toHaveTextContent('1');
    expect(screen.getByRole('button', { name: 'Fewer tickets' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'More tickets' }));

    expect(screen.getByLabelText('Tickets selected')).toHaveTextContent('2');
    expect(screen.getByText('₹4,998')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'More tickets' })).toBeDisabled();
  });

  it('books the tickets and opens the confirmation', async () => {
    vi.mocked(eventsApi.getEvent).mockResolvedValue(makeEvent());
    vi.mocked(bookingsApi.bookTickets).mockResolvedValue(makeBooking({ tickets: 2 }));
    const { user } = renderDetails();
    await screen.findByRole('heading', { level: 1 });

    await user.click(screen.getByRole('button', { name: 'More tickets' }));
    await user.click(screen.getByRole('button', { name: 'Book 2 tickets' }));

    expect(bookingsApi.bookTickets).toHaveBeenCalledWith('e1', 2);
    expect(await screen.findByRole('heading', { name: 'Confirmation for 2 tickets' })).toBeInTheDocument();
  });

  it('cannot book a sold-out event', async () => {
    vi.mocked(eventsApi.getEvent).mockResolvedValue(makeEvent({ seatsAvailable: 0 }));
    renderDetails();

    expect(await screen.findByRole('button', { name: 'Sold out' })).toBeDisabled();
    expect(screen.getByText('Every seat for this event has been booked.')).toBeInTheDocument();
  });

  it('cannot book an event that has already started', async () => {
    vi.mocked(eventsApi.getEvent).mockResolvedValue(makeEvent({ dateTime: daysFromNow(-1) }));
    renderDetails();

    expect(await screen.findByRole('button', { name: 'Booking closed' })).toBeDisabled();
    expect(screen.getByText('This event has already started.')).toBeInTheDocument();
  });

  it('shows why a booking failed and reloads the latest seat count', async () => {
    vi.mocked(eventsApi.getEvent)
      .mockResolvedValueOnce(makeEvent({ seatsAvailable: 5 }))
      .mockResolvedValueOnce(makeEvent({ seatsAvailable: 1 }));
    vi.mocked(bookingsApi.bookTickets).mockRejectedValue(apiError(409, { message: 'Only 1 seat left' }));
    const { user } = renderDetails();
    await screen.findByRole('heading', { level: 1 });

    await user.click(screen.getByRole('button', { name: 'More tickets' }));
    await user.click(screen.getByRole('button', { name: 'Book 2 tickets' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Only 1 seat left');
    expect(await screen.findByText('Only 1 left')).toBeInTheDocument();
    expect(screen.getByLabelText('Tickets selected')).toHaveTextContent('1');
  });

  it('shows a not-found state for an unknown event', async () => {
    vi.mocked(eventsApi.getEvent).mockRejectedValue(apiError(404, { message: 'Event not found' }));
    renderDetails();

    expect(await screen.findByRole('heading', { name: 'Event not found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /back to events/i })).toHaveAttribute('href', '/');
  });
});
