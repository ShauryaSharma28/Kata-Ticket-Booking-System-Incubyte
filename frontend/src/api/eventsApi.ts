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
