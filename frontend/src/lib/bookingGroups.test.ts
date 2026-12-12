import { groupBookings } from './bookingGroups';
import { bookingFor, daysFromNow } from '../test/fixtures';

describe('groupBookings', () => {
  it('splits bookings into upcoming, past and cancelled', () => {
    const upcoming = bookingFor('Next week', daysFromNow(7), { id: 'b1' });
    const past = bookingFor('Last week', daysFromNow(-7), { id: 'b2' });
    const cancelled = bookingFor('Changed my mind', daysFromNow(3), { id: 'b3', status: 'cancelled' });
    const cancelledPast = bookingFor('Old cancellation', daysFromNow(-3), { id: 'b4', status: 'cancelled' });

    expect(groupBookings([upcoming, past, cancelled, cancelledPast])).toEqual({
      upcoming: [upcoming],
      past: [past],
      cancelled: [cancelled, cancelledPast],
    });
  });

  it('lists upcoming bookings soonest first and past bookings most recent first', () => {
    const later = bookingFor('Later', daysFromNow(20), { id: 'later' });
    const sooner = bookingFor('Sooner', daysFromNow(2), { id: 'sooner' });
    const longAgo = bookingFor('Long ago', daysFromNow(-30), { id: 'long-ago' });
    const recently = bookingFor('Recently', daysFromNow(-1), { id: 'recently' });

    const groups = groupBookings([later, longAgo, sooner, recently]);

    expect(groups.upcoming.map((b) => b.id)).toEqual(['sooner', 'later']);
    expect(groups.past.map((b) => b.id)).toEqual(['recently', 'long-ago']);
  });
});
