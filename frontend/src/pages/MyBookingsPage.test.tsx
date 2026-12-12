import { screen, within } from '@testing-library/react';
import { Route, Routes } from 'react-router';
import { MyBookingsPage } from './MyBookingsPage';
import * as bookingsApi from '../api/bookingsApi';
import { apiError } from '../test/apiErrors';
import { bookingFor, daysFromNow } from '../test/fixtures';
import { renderWithProviders, userSession } from '../test/render';

vi.mock('../api/bookingsApi');

const gala = bookingFor('Winter Gala', daysFromNow(5), { id: 'aaaa1111-0000-0000-0000-000000000000', tickets: 2, totalPrice: 4998 });
const marathon = bookingFor('Spring Marathon', daysFromNow(-10), { id: 'bbbb2222-0000-0000-0000-000000000000' });
const comedy = bookingFor('Comedy Night', daysFromNow(8), { id: 'cccc3333-0000-0000-0000-000000000000', status: 'cancelled' });

function renderPage() {
  return renderWithProviders(
    <Routes>
      <Route path="/bookings" element={<MyBookingsPage />} />
    </Routes>,
    { route: '/bookings', session: userSession },
  );
}

describe('MyBookingsPage', () => {
  it('shows upcoming bookings first, as tickets', async () => {
    vi.mocked(bookingsApi.listMyBookings).mockResolvedValue([gala, marathon, comedy]);
    renderPage();

    expect(screen.getByRole('status', { name: 'Loading bookings' })).toBeInTheDocument();
    const ticket = await screen.findByRole('article', { name: 'Winter Gala' });
    expect(ticket).toHaveTextContent('AAAA1111');
    expect(ticket).toHaveTextContent('2 tickets');
    expect(ticket).toHaveTextContent('₹4,998');
    expect(screen.getByRole('tab', { name: /upcoming/i })).toHaveAttribute('aria-selected', 'true');
    expect(screen.queryByRole('article', { name: 'Spring Marathon' })).not.toBeInTheDocument();
  });

  it('switches between upcoming, past and cancelled bookings', async () => {
    vi.mocked(bookingsApi.listMyBookings).mockResolvedValue([gala, marathon, comedy]);
    const { user } = renderPage();
    await screen.findByRole('article', { name: 'Winter Gala' });

    await user.click(screen.getByRole('tab', { name: /past/i }));
    const past = screen.getByRole('article', { name: 'Spring Marathon' });
    expect(within(past).queryByRole('button', { name: 'Cancel booking' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /cancelled/i }));
    const cancelled = screen.getByRole('article', { name: 'Comedy Night' });
    expect(cancelled).toHaveTextContent('Cancelled');
    expect(within(cancelled).queryByRole('button', { name: 'Cancel booking' })).not.toBeInTheDocument();
  });

  it('cancels a booking after confirmation and moves it to Cancelled', async () => {
    vi.mocked(bookingsApi.listMyBookings).mockResolvedValue([gala]);
    vi.mocked(bookingsApi.cancelBooking).mockResolvedValue({ ...gala, status: 'cancelled', cancelledAt: new Date().toISOString() });
    const { user } = renderPage();
    const ticket = await screen.findByRole('article', { name: 'Winter Gala' });

    await user.click(within(ticket).getByRole('button', { name: 'Cancel booking' }));
    const dialog = screen.getByRole('dialog', { name: 'Cancel this booking?' });
    expect(dialog).toHaveTextContent('2 tickets for Winter Gala');
    await user.click(within(dialog).getByRole('button', { name: 'Yes, cancel booking' }));

    expect(bookingsApi.cancelBooking).toHaveBeenCalledWith(gala.id);
    expect(await screen.findByText('Booking cancelled. Your 2 tickets have been released.')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByRole('article', { name: 'Winter Gala' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /cancelled/i }));
    expect(screen.getByRole('article', { name: 'Winter Gala' })).toHaveTextContent('Cancelled');
  });

  it('keeps the booking when the user changes their mind', async () => {
    vi.mocked(bookingsApi.listMyBookings).mockResolvedValue([gala]);
    const { user } = renderPage();
    const ticket = await screen.findByRole('article', { name: 'Winter Gala' });

    await user.click(within(ticket).getByRole('button', { name: 'Cancel booking' }));
    await user.click(screen.getByRole('button', { name: 'Keep booking' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(bookingsApi.cancelBooking).not.toHaveBeenCalled();
  });

  it('shows why a cancellation failed and reloads the bookings', async () => {
    vi.mocked(bookingsApi.listMyBookings)
      .mockResolvedValueOnce([gala])
      .mockResolvedValueOnce([{ ...gala, status: 'cancelled' }]);
    vi.mocked(bookingsApi.cancelBooking).mockRejectedValue(apiError(409, { message: 'This booking is already cancelled' }));
    const { user } = renderPage();
    const ticket = await screen.findByRole('article', { name: 'Winter Gala' });

    await user.click(within(ticket).getByRole('button', { name: 'Cancel booking' }));
    await user.click(screen.getByRole('button', { name: 'Yes, cancel booking' }));

    expect(await screen.findByText('This booking is already cancelled')).toBeInTheDocument();
    expect(bookingsApi.listMyBookings).toHaveBeenCalledTimes(2);
  });

  it('invites the user to book when they have no bookings', async () => {
    vi.mocked(bookingsApi.listMyBookings).mockResolvedValue([]);
    renderPage();

    expect(await screen.findByText('No upcoming bookings')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /browse events/i })).toHaveAttribute('href', '/');
  });

  it('shows the error and retries when loading fails', async () => {
    vi.mocked(bookingsApi.listMyBookings)
      .mockRejectedValueOnce(apiError(500, { message: 'Something went wrong' }))
      .mockResolvedValueOnce([gala]);
    const { user } = renderPage();

    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong');
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByRole('article', { name: 'Winter Gala' })).toBeInTheDocument();
  });
});
