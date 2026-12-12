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

/** Only https URLs, so the page never loads insecure or script ("javascript:") URLs. */
const imageUrl = z
  .url({ protocol: /^https$/, error: 'Image URL must be a valid https URL' })
  .max(2048, { error: 'Image URL is too long' })
  .nullable();

export const createEventSchema = z.object({ ...eventFields, imageUrl: imageUrl.optional() });

/** Query parameters arrive as strings; an empty value counts as "not given". */
const blankToUndefined = (value: unknown) => (value === '' ? undefined : value);

/** Accepts YYYY-MM-DD (expanded to the start or end of that UTC day) or a full ISO timestamp. */
const dateParam = (boundary: 'start' | 'end') =>
  z.preprocess(
    blankToUndefined,
    z
      .union([z.iso.date(), z.iso.datetime({ offset: true })], {
        error: 'Must be a date (YYYY-MM-DD) or an ISO 8601 timestamp',
      })
      .transform((value) =>
        value.length === 10
          ? new Date(`${value}T${boundary === 'start' ? '00:00:00.000' : '23:59:59.999'}Z`)
          : new Date(value),
      )
      .optional(),
  );

const priceParam = z.preprocess(
  blankToUndefined,
  z.coerce
    .number({ error: 'Must be a number' })
    .min(0, { error: 'Cannot be negative' })
    .optional(),
);

const textParam = z.preprocess(blankToUndefined, z.string().trim().max(150).optional());

export const searchEventsSchema = z
  .object({
    name: textParam,
    venue: textParam,
    category: z.preprocess(blankToUndefined, eventFields.category.optional()),
    from: dateParam('start'),
    to: dateParam('end'),
    minPrice: priceParam,
    maxPrice: priceParam,
  })
  .superRefine((query, ctx) => {
    if (query.from && query.to && query.from > query.to) {
      ctx.addIssue({ code: 'custom', path: ['to'], message: '"to" must not be before "from"' });
    }
    if (query.minPrice !== undefined && query.maxPrice !== undefined && query.minPrice > query.maxPrice) {
      ctx.addIssue({ code: 'custom', path: ['maxPrice'], message: 'maxPrice must not be below minPrice' });
    }
  });

/**
 * Partial update: any event field except seats, at least one required.
 * Seats are rejected with a pointer to add-seats rather than silently ignored.
 */
export const updateEventSchema = z
  .object({
    code: eventFields.code.optional(),
    name: eventFields.name.optional(),
    venue: eventFields.venue.optional(),
    category: eventFields.category.optional(),
    dateTime: eventFields.dateTime.optional(),
    ticketPrice: eventFields.ticketPrice.optional(),
    imageUrl: imageUrl.optional(),
    seatsAvailable: z
      .never({ error: 'Seats cannot be edited here; use POST /api/events/:id/add-seats' })
      .optional(),
  })
  .refine((changes) => Object.keys(changes).length > 0, { error: 'Provide at least one field to update' });

export const addSeatsSchema = z.object({
  seats: z
    .number({ error: 'Seats must be a number' })
    .int({ error: 'Seats must be a whole number' })
    .min(1, { error: 'Add at least 1 seat' })
    .max(100_000, { error: 'Cannot add more than 100000 seats at once' }),
});
