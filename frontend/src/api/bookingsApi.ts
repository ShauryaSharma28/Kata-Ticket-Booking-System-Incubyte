import { apiClient } from './client';
import type { Booking } from './types';

/** Books `tickets` seats; the server decides if that is possible and returns the booking. */
export async function bookTickets(eventId: string, tickets: number): Promise<Booking> {
  const { data } = await apiClient.post<Booking>(`/events/${encodeURIComponent(eventId)}/book`, { tickets });
  return data;
}

/** The logged-in user's bookings (all statuses), newest first. */
export async function listMyBookings(): Promise<Booking[]> {
  const { data } = await apiClient.get<Booking[]>('/bookings/me');
  return data;
}

/** Cancels one of the user's own bookings; the server returns the seats to the event. */
export async function cancelBooking(bookingId: string): Promise<Booking> {
  const { data } = await apiClient.post<Booking>(`/bookings/${encodeURIComponent(bookingId)}/cancel`);
  return data;
}
