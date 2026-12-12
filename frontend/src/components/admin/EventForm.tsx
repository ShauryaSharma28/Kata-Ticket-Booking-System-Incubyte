import { CalendarDays, Info, MapPin } from 'lucide-react';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { getErrorMessage, getFieldErrors } from '../../api/errors';
import { CATEGORIES, type Category } from '../../api/types';
import { CATEGORY_STYLES } from '../../lib/categories';
import { formatDate, formatTime } from '../../lib/dates';
import type { EventFormValues } from '../../lib/eventForm';
import { formatPrice } from '../../lib/money';
import { Alert } from '../ui/Alert';
import { Button } from '../ui/Button';
import { SelectField } from '../ui/SelectField';
import { TextField } from '../ui/TextField';
import { CategoryChip } from '../events/CategoryChip';
import { EventPoster } from '../events/EventPoster';

interface EventFormProps {
  mode: 'create' | 'edit';
  initial: EventFormValues;
  /** Current seats, shown read-only when editing. */
  currentSeats?: number;
  /** Saves the values; throw the API error to have it shown on the form. */
  onSubmit: (values: EventFormValues) => Promise<void>;
}

const categoryOptions = CATEGORIES.map((category) => ({ value: category, label: CATEGORY_STYLES[category].label }));

/**
 * Create / edit form with a live preview of the event card. It holds text as
 * typed and leaves validation to the API, which explains any problem per field.
 */
export function EventForm({ mode, initial, currentSeats, onSubmit }: EventFormProps) {
  const [values, setValues] = useState<EventFormValues>(initial);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  /** Updates one field and clears that field's old error, since it may now be fixed. */
  const set = (field: keyof EventFormValues) => (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setValues((current) => ({ ...current, [field]: event.target.value }));
    setFieldErrors(({ [field]: _fixed, ...rest }) => rest);
  };

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setFieldErrors({});
    try {
      await onSubmit(values);
    } catch (err) {
      const fields = getFieldErrors(err);
      setFieldErrors(fields);
      if (Object.keys(fields).length === 0) setError(getErrorMessage(err));
      setSubmitting(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <form onSubmit={handleSubmit} noValidate className="glass space-y-5 rounded-3xl p-6 sm:p-8">
        {error && <Alert>{error}</Alert>}
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Event code" value={values.code} onChange={set('code')} error={fieldErrors.code} hint="3–30 letters, digits or hyphens; saved in capitals" placeholder="JAZZ-2027" />
          <SelectField label="Category" value={values.category} onChange={set('category')} error={fieldErrors.category} options={categoryOptions} placeholder="Choose a category" />
        </div>
        <TextField label="Event name" value={values.name} onChange={set('name')} error={fieldErrors.name} placeholder="Midnight Jazz Sessions" />
        <TextField label="Venue" value={values.venue} onChange={set('venue')} error={fieldErrors.venue} placeholder="Blue Lantern Club" />
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Date and time" type="datetime-local" value={values.dateTime} onChange={set('dateTime')} error={fieldErrors.dateTime} hint="In your local time" />
          <TextField label="Ticket price (₹)" type="number" min={0} step="0.01" inputMode="decimal" value={values.ticketPrice} onChange={set('ticketPrice')} error={fieldErrors.ticketPrice} placeholder="999" />
        </div>
        {mode === 'create' ? (
          <TextField label="Seats available" type="number" min={0} step="1" inputMode="numeric" value={values.seatsAvailable} onChange={set('seatsAvailable')} error={fieldErrors.seatsAvailable} placeholder="250" />
        ) : (
          <p className="flex items-start gap-2 rounded-xl border border-white/10 bg-night-900/60 p-3.5 text-sm text-slate-300">
            <Info className="mt-0.5 size-4 shrink-0 text-brand-300" aria-hidden />
            <span>
              {currentSeats} seats available. Seats can't be edited here, so bookings stay consistent; to add more, use Add seats on the events list.
            </span>
          </p>
        )}
        <TextField label="Poster image URL (optional)" type="url" value={values.imageUrl} onChange={set('imageUrl')} error={fieldErrors.imageUrl} hint="An https link to a photo; leave empty for a generated poster" placeholder="https://…" />
        <div className="flex justify-end pt-2">
          <Button type="submit" size="lg" loading={submitting}>
            {mode === 'create' ? 'Create event' : 'Save changes'}
          </Button>
        </div>
      </form>

      <LivePreview values={values} />
    </div>
  );
}

/** How the event card will look, updated as the admin types. */
function LivePreview({ values }: { values: EventFormValues }) {
  const category: Category = values.category || 'concert';
  const imageUrl = values.imageUrl.trim().startsWith('https://') ? values.imageUrl.trim() : null;
  const date = values.dateTime ? new Date(values.dateTime) : null;
  const validDate = date && !Number.isNaN(date.getTime()) ? date.toISOString() : null;

  return (
    <section aria-label="Live preview" className="lg:sticky lg:top-24 lg:self-start">
      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Live preview</p>
      <div className="glass overflow-hidden rounded-3xl">
        <div className="relative aspect-[4/3]">
          <EventPoster key={imageUrl ?? category} imageUrl={imageUrl} category={category} eager />
          <div className="absolute inset-0 bg-gradient-to-t from-night-900 via-night-900/10 to-transparent" />
          {values.category && <CategoryChip category={values.category} className="absolute right-4 top-4" />}
        </div>
        <div className="space-y-2 p-5">
          <h3 className="line-clamp-2 text-lg font-bold text-white">{values.name || 'Event name'}</h3>
          <p className="flex items-center gap-2 text-sm text-slate-400">
            <MapPin className="size-4 text-brand-400" aria-hidden /> {values.venue || 'Venue'}
          </p>
          <p className="flex items-center gap-2 text-sm text-slate-400">
            <CalendarDays className="size-4 text-brand-400" aria-hidden /> {validDate ? `${formatDate(validDate)} · ${formatTime(validDate)}` : 'Date and time'}
          </p>
          <p className="border-t border-white/10 pt-3 text-right font-display text-xl font-bold text-white">
            {values.ticketPrice !== '' && !Number.isNaN(Number(values.ticketPrice)) ? formatPrice(Number(values.ticketPrice)) : '₹—'}
          </p>
        </div>
      </div>
    </section>
  );
}
