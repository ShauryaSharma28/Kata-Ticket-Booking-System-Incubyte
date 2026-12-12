import { emptyEventForm, toCreatePayload, toFormValues, toUpdatePayload } from './eventForm';
import { makeEvent } from '../test/fixtures';

const filled = {
  code: 'JAZZ-27',
  name: 'Jazz Night',
  venue: 'Blue Hall',
  category: 'concert' as const,
  dateTime: '2027-01-15T19:00',
  ticketPrice: '24.5',
  seatsAvailable: '100',
  imageUrl: '',
};

describe('event form conversions', () => {
  it('starts empty', () => {
    expect(emptyEventForm()).toEqual({ code: '', name: '', venue: '', category: '', dateTime: '', ticketPrice: '', seatsAvailable: '', imageUrl: '' });
  });

  it('turns form text into the API payload for a new event', () => {
    expect(toCreatePayload(filled)).toEqual({
      code: 'JAZZ-27',
      name: 'Jazz Night',
      venue: 'Blue Hall',
      category: 'concert',
      dateTime: new Date('2027-01-15T19:00').toISOString(),
      ticketPrice: 24.5,
      seatsAvailable: 100,
    });
  });

  it('leaves blank numbers and dates out, so the API explains what is missing', () => {
    const payload = toCreatePayload({ ...filled, dateTime: '', ticketPrice: '', seatsAvailable: '' });

    expect(payload.dateTime).toBeUndefined();
    expect(payload.ticketPrice).toBeUndefined();
    expect(payload.seatsAvailable).toBeUndefined();
  });

  it('sends the poster URL when one is given', () => {
    expect(toCreatePayload({ ...filled, imageUrl: ' https://images.example.com/a.jpg ' }).imageUrl).toBe('https://images.example.com/a.jpg');
  });

  it('never sends seats in an update (seats change only through Add seats) and clears a removed poster', () => {
    const payload = toUpdatePayload(filled);

    expect(payload).not.toHaveProperty('seatsAvailable');
    expect(payload.imageUrl).toBeNull();
    expect(payload.ticketPrice).toBe(24.5);
  });

  it('fills the form from an existing event, keeping the same moment in time', () => {
    const event = makeEvent({ dateTime: '2027-03-01T13:30:00.000Z', ticketPrice: 1299, seatsAvailable: 80, imageUrl: null });

    const values = toFormValues(event);

    expect(values).toMatchObject({ code: event.code, name: event.name, ticketPrice: '1299', seatsAvailable: '80', imageUrl: '' });
    expect(toCreatePayload(values).dateTime).toBe('2027-03-01T13:30:00.000Z');
  });
});
