import type { EventPayload } from '../lib/eventForm';
import type { EventFilters } from '../lib/eventFilters';
import { apiClient } from './client';
import type { EventItem } from './types';

/** All upcoming events, soonest first. */
export async function listUpcomingEvents(): Promise<EventItem[]> {
  const { data } = await apiClient.get<EventItem[]>('/events');
  return data;
}

/** Upcoming events matching every given filter (name, venue, category, date and price range). */
export async function searchEvents(filters: EventFilters): Promise<EventItem[]> {
  const { data } = await apiClient.get<EventItem[]>('/events/search', { params: filters });
  return data;
}

export async function getEvent(id: string): Promise<EventItem> {
  const { data } = await apiClient.get<EventItem>(`/events/${encodeURIComponent(id)}`);
  return data;
}

/* Admin only. The API rejects these for regular users (403), whatever the UI shows. */

export async function createEvent(payload: EventPayload): Promise<EventItem> {
  const { data } = await apiClient.post<EventItem>('/events', payload);
  return data;
}

export async function updateEvent(id: string, payload: EventPayload): Promise<EventItem> {
  const { data } = await apiClient.put<EventItem>(`/events/${encodeURIComponent(id)}`, payload);
  return data;
}

export async function deleteEvent(id: string): Promise<void> {
  await apiClient.delete(`/events/${encodeURIComponent(id)}`);
}

export async function addSeats(id: string, seats: number): Promise<EventItem> {
  const { data } = await apiClient.post<EventItem>(`/events/${encodeURIComponent(id)}/add-seats`, { seats });
  return data;
}
