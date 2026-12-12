import type { Category, EventItem } from '../api/types';

/** What the admin form holds: every field as text, exactly as typed. */
export interface EventFormValues {
  code: string;
  name: string;
  venue: string;
  category: Category | '';
  /** Local date and time from <input type="datetime-local">, e.g. "2027-01-15T19:00". */
  dateTime: string;
  ticketPrice: string;
  seatsAvailable: string;
  imageUrl: string;
}

/** What the API accepts. Missing values are left out so the API can say what is required. */
export interface EventPayload {
  code?: string;
  name?: string;
  venue?: string;
  category?: Category;
  dateTime?: string;
  ticketPrice?: number;
  seatsAvailable?: number;
  imageUrl?: string | null;
}

export const emptyEventForm = (): EventFormValues => ({
  code: '',
  name: '',
  venue: '',
  category: '',
  dateTime: '',
  ticketPrice: '',
  seatsAvailable: '',
  imageUrl: '',
});

const toNumber = (text: string) => (text.trim() === '' ? undefined : Number(text));

/** Local "YYYY-MM-DDTHH:mm" to an ISO timestamp (the browser knows the admin's time zone). */
const toIso = (local: string) => (local ? new Date(local).toISOString() : undefined);

const pad = (n: number) => String(n).padStart(2, '0');

/** ISO timestamp to the local "YYYY-MM-DDTHH:mm" a datetime-local input expects. */
function toLocalInput(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function sharedFields(values: EventFormValues): EventPayload {
  return {
    code: values.code,
    name: values.name,
    venue: values.venue,
    category: values.category || undefined,
    dateTime: toIso(values.dateTime),
    ticketPrice: toNumber(values.ticketPrice),
  };
}

export function toCreatePayload(values: EventFormValues): EventPayload {
  const imageUrl = values.imageUrl.trim();
  return {
    ...sharedFields(values),
    seatsAvailable: toNumber(values.seatsAvailable),
    ...(imageUrl ? { imageUrl } : {}),
  };
}

/** Seats are never sent: the API only changes them through add-seats. A cleared poster is sent as null. */
export function toUpdatePayload(values: EventFormValues): EventPayload {
  return { ...sharedFields(values), imageUrl: values.imageUrl.trim() || null };
}

export function toFormValues(event: EventItem): EventFormValues {
  return {
    code: event.code,
    name: event.name,
    venue: event.venue,
    category: event.category,
    dateTime: toLocalInput(event.dateTime),
    ticketPrice: String(event.ticketPrice),
    seatsAvailable: String(event.seatsAvailable),
    imageUrl: event.imageUrl ?? '',
  };
}
