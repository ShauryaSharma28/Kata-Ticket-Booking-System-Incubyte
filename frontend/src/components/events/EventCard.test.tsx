import { screen } from '@testing-library/react';
import { EventCard } from './EventCard';
import { makeEvent } from '../../test/fixtures';
import { renderWithProviders } from '../../test/render';

describe('EventCard', () => {
  it('shows the key details and links to the event page', () => {
    renderWithProviders(<EventCard event={makeEvent({ id: 'e9', name: 'City Derby Night', venue: 'Central Stadium', category: 'sports', ticketPrice: 1499 })} />);

    const card = screen.getByRole('article', { name: 'City Derby Night' });
    expect(card).toHaveTextContent('Central Stadium');
    expect(card).toHaveTextContent('₹1,499');
    expect(card).toHaveTextContent('sports');
    expect(screen.getByRole('link', { name: /city derby night/i })).toHaveAttribute('href', '/events/e9');
  });

  it('flags a sold-out event', () => {
    renderWithProviders(<EventCard event={makeEvent({ seatsAvailable: 0 })} />);

    expect(screen.getByRole('article')).toHaveTextContent('Sold out');
  });

  it('flags an event that is nearly sold out', () => {
    renderWithProviders(<EventCard event={makeEvent({ seatsAvailable: 3 })} />);

    expect(screen.getByRole('article')).toHaveTextContent('Only 3 left');
  });

  it('draws a generated poster when the event has no image', () => {
    renderWithProviders(<EventCard event={makeEvent({ imageUrl: null, category: 'theatre' })} />);

    expect(screen.getByTestId('generated-poster')).toBeInTheDocument();
  });
});
