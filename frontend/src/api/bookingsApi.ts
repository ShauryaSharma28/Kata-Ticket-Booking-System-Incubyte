import { apiClient } from './client';
import type { Booking } from './types';

/** Books `tickets` seats; the server decides if that is possible and returns the booking. */
export async function bookTickets(eventId: string, tickets: number): Promise<Booking> {
  const { data } = await apiClient.post<Booking>(`/events/${encodeURIComponent(eventId)}/book`, { tickets });
  return data;
}
