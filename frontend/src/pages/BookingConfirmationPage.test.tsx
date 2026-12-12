import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { BookingConfirmationPage } from './BookingConfirmationPage';
import { makeBooking, makeEvent } from '../test/fixtures';

function renderConfirmation(state?: unknown) {
  return render(
    <MemoryRouter initialEntries={[{ pathname: '/booking-confirmed', state }]}>
      <Routes>
        <Route path="/booking-confirmed" element={<BookingConfirmationPage />} />
        <Route path="/" element={<h1>Home page</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('BookingConfirmationPage', () => {
  it('shows the booking as a ticket', () => {
    const booking = makeBooking({ id: '7f3c9a1e-1111-2222-3333-444455556666', tickets: 2, totalPrice: 4998 });
    renderConfirmation({ booking, event: makeEvent() });

    expect(screen.getByRole('heading', { name: "You're going!" })).toBeInTheDocument();
    expect(screen.getByText('Neon Skyline Live')).toBeInTheDocument();
    expect(screen.getByText('₹4,998')).toBeInTheDocument();
    expect(screen.getByText('7F3C9A1E')).toBeInTheDocument();
    expect(screen.getByText('2 tickets')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /view my bookings/i })).toHaveAttribute('href', '/bookings');
  });

  it('goes home when opened without a booking (e.g. after a refresh)', () => {
    renderConfirmation();

    expect(screen.getByRole('heading', { name: 'Home page' })).toBeInTheDocument();
  });
});
