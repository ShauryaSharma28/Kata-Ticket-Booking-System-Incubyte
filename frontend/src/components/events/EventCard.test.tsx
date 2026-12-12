import { screen } from '@testing-library/react';
import { EventCard } from './EventCard';
import { daysFromNow, makeEvent } from '../../test/fixtures';
import { renderWithProviders } from '../../test/render';

describe('EventCard', () => {
  it('shows the key details and links to the event page', () => {
    renderWithProviders(<EventCard onBook={vi.fn()} event={makeEvent({ id: 'e9', name: 'City Derby Night', venue: 'Central Stadium', category: 'sports', ticketPrice: 1499 })} />);

    const card = screen.getByRole('article', { name: 'City Derby Night' });
    expect(card).toHaveTextContent('Central Stadium');
    expect(card).toHaveTextContent('₹1,499');
    expect(card).toHaveTextContent('sports');
    expect(screen.getByRole('link', { name: /city derby night/i })).toHaveAttribute('href', '/events/e9');
  });

  it('flags a sold-out event', () => {
    renderWithProviders(<EventCard onBook={vi.fn()} event={makeEvent({ seatsAvailable: 0 })} />);

    expect(screen.getByRole('article')).toHaveTextContent('Sold out');
  });

  it('flags an event that is nearly sold out', () => {
    renderWithProviders(<EventCard onBook={vi.fn()} event={makeEvent({ seatsAvailable: 3 })} />);

    expect(screen.getByRole('article')).toHaveTextContent('Only 3 left');
  });

  it('draws a generated poster when the event has no image', () => {
    renderWithProviders(<EventCard onBook={vi.fn()} event={makeEvent({ imageUrl: null, category: 'theatre' })} />);

    expect(screen.getByTestId('generated-poster')).toBeInTheDocument();
  });

  it('has a Book button that starts booking this event', async () => {
    const onBook = vi.fn();
    const event = makeEvent({ name: 'City Derby Night' });
    const { user } = renderWithProviders(<EventCard event={event} onBook={onBook} />);

    await user.click(screen.getByRole('button', { name: 'Book tickets for City Derby Night' }));

    expect(onBook).toHaveBeenCalledWith(event);
  });

  it('disables the Book button when the event is sold out', () => {
    renderWithProviders(<EventCard onBook={vi.fn()} event={makeEvent({ name: 'Acoustic Night', seatsAvailable: 0 })} />);

    expect(screen.getByRole('button', { name: 'Book tickets for Acoustic Night' })).toBeDisabled();
  });

  it('disables the Book button when the event has already started', () => {
    renderWithProviders(<EventCard onBook={vi.fn()} event={makeEvent({ name: 'Morning Run', dateTime: daysFromNow(-1) })} />);

    expect(screen.getByRole('button', { name: 'Book tickets for Morning Run' })).toBeDisabled();
  });
});
