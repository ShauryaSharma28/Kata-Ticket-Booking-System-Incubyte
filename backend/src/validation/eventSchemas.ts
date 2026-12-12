import { z } from 'zod';
import { CATEGORIES } from '../domain/event';

const hasAtMostTwoDecimals = (value: number) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-9;

const text = (label: string) =>
  z
    .string({ error: `${label} is required` })
    .trim()
    .min(1, { error: `${label} is required` })
    .max(150, { error: `${label} must be at most 150 characters` });

export const eventFields = {
  code: z
    .string({ error: 'Code is required' })
    .trim()
    .regex(/^[A-Za-z0-9-]{3,30}$/, { error: 'Code must be 3-30 letters, digits or hyphens' }),
  name: text('Name'),
  venue: text('Venue'),
  category: z.enum(CATEGORIES, { error: `Category must be one of: ${CATEGORIES.join(', ')}` }),
  dateTime: z
    .iso.datetime({ offset: true, error: 'Date and time must be an ISO 8601 timestamp' })
    .transform((value) => new Date(value)),
  ticketPrice: z
    .number({ error: 'Ticket price must be a number' })
    .min(0, { error: 'Ticket price cannot be negative' })
    .max(1_000_000, { error: 'Ticket price is too large' })
    .refine(hasAtMostTwoDecimals, { error: 'Ticket price can have at most 2 decimal places' }),
  seatsAvailable: z
    .number({ error: 'Seats must be a number' })
    .int({ error: 'Seats must be a whole number' })
    .min(0, { error: 'Seats cannot be negative' })
    .max(1_000_000, { error: 'Seats value is too large' }),
};

export const createEventSchema = z.object(eventFields);
