import { getAvailability } from './availability';
import { daysFromNow, makeEvent } from '../test/fixtures';

describe('getAvailability', () => {
  it('is bookable with plenty of seats', () => {
    expect(getAvailability(makeEvent({ seatsAvailable: 420 }))).toEqual({ canBook: true, tone: 'available', label: '420 seats left' });
  });

  it('warns when only a few seats remain', () => {
    expect(getAvailability(makeEvent({ seatsAvailable: 3 }))).toEqual({ canBook: true, tone: 'low', label: 'Only 3 left' });
  });

  it('cannot be booked when sold out', () => {
    expect(getAvailability(makeEvent({ seatsAvailable: 0 }))).toEqual({ canBook: false, tone: 'soldOut', label: 'Sold out' });
  });

  it('cannot be booked once the event has started, even with seats left', () => {
    expect(getAvailability(makeEvent({ dateTime: daysFromNow(-1), seatsAvailable: 50 }))).toEqual({
      canBook: false,
      tone: 'started',
      label: 'Already started',
    });
  });
});
