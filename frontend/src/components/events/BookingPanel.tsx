import { Minus, Plus, ShieldCheck, Ticket } from 'lucide-react';
import { useEffect, useState } from 'react';
import { bookTickets } from '../../api/bookingsApi';
import { getErrorMessage, getFieldErrors } from '../../api/errors';
import type { Booking, EventItem } from '../../api/types';
import { getAvailability } from '../../lib/availability';
import { cn } from '../../lib/cn';
import { formatPrice, calculateTotal } from '../../lib/money';
import { Alert } from '../ui/Alert';
import { Button } from '../ui/Button';
import { AvailabilityBadge } from './AvailabilityBadge';

interface BookingPanelProps {
  event: EventItem;
  onBooked: (booking: Booking) => void;
  /** Called after a failed booking so the page can fetch the latest seat count. */
  onBookingFailed: () => void;
  /** Inside another surface (e.g. a dialog): no card background or sticky positioning. */
  embedded?: boolean;
}

const CLOSED_REASON = {
  soldOut: 'Every seat for this event has been booked.',
  started: 'This event has already started.',
} as const;

/**
 * Quantity picker, live total and Book button. The picker stays within the
 * seats available, but the server re-checks everything when the booking is made.
 */
export function BookingPanel({ event, onBooked, onBookingFailed, embedded = false }: BookingPanelProps) {
  const availability = getAvailability(event);
  const maxTickets = Math.max(event.seatsAvailable, 1);
  const [tickets, setTickets] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // If fewer seats are left after a reload, bring the selection down to match.
  useEffect(() => setTickets((current) => Math.min(current, maxTickets)), [maxTickets]);

  async function handleBook() {
    setSubmitting(true);
    setError(null);
    try {
      onBooked(await bookTickets(event.id, tickets));
    } catch (err) {
      const fieldMessages = Object.values(getFieldErrors(err));
      setError(fieldMessages.length > 0 ? fieldMessages.join(' ') : getErrorMessage(err));
      onBookingFailed();
    } finally {
      setSubmitting(false);
    }
  }

  const buttonLabel = availability.canBook
    ? `Book ${tickets} ${tickets === 1 ? 'ticket' : 'tickets'}`
    : availability.tone === 'soldOut'
      ? 'Sold out'
      : 'Booking closed';

  return (
    <aside aria-label="Book tickets" className={cn('p-6', !embedded && 'glass rounded-3xl lg:sticky lg:top-24')}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wider text-slate-500">Price per ticket</p>
          <p className="font-display text-3xl font-bold text-white">{formatPrice(event.ticketPrice)}</p>
        </div>
        <AvailabilityBadge availability={availability} />
      </div>

      {availability.canBook ? (
        <>
          <div className="mt-6 flex items-center justify-between rounded-2xl border border-white/10 bg-night-900/60 p-2">
            <button
              type="button"
              aria-label="Fewer tickets"
              disabled={tickets <= 1 || submitting}
              onClick={() => setTickets((n) => n - 1)}
              className="grid size-11 cursor-pointer place-items-center rounded-xl bg-white/5 text-white transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <Minus className="size-4" />
            </button>
            <div className="text-center">
              <output aria-label="Tickets selected" aria-live="polite" className="block font-display text-3xl font-bold text-white">
                {tickets}
              </output>
              <span className="text-xs text-slate-500">{tickets === 1 ? 'ticket' : 'tickets'}</span>
            </div>
            <button
              type="button"
              aria-label="More tickets"
              disabled={tickets >= event.seatsAvailable || submitting}
              onClick={() => setTickets((n) => n + 1)}
              className="grid size-11 cursor-pointer place-items-center rounded-xl bg-white/5 text-white transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <Plus className="size-4" />
            </button>
          </div>

          <dl className="mt-5 space-y-2 text-sm">
            <div className="flex justify-between text-slate-400">
              <dt>
                {formatPrice(event.ticketPrice)} × {tickets}
              </dt>
              <dd />
            </div>
            <div className="flex items-baseline justify-between border-t border-white/10 pt-3">
              <dt className="font-semibold text-slate-200">Total</dt>
              <dd className="font-display text-2xl font-bold text-gradient">{formatPrice(calculateTotal(event.ticketPrice, tickets))}</dd>
            </div>
          </dl>
        </>
      ) : (
        <p className="mt-6 rounded-2xl border border-white/10 bg-night-900/60 p-4 text-sm text-slate-300">{CLOSED_REASON[availability.tone as keyof typeof CLOSED_REASON]}</p>
      )}

      {error && (
        <div className="mt-5">
          <Alert>{error}</Alert>
        </div>
      )}

      <Button size="lg" className="mt-6 w-full" disabled={!availability.canBook} loading={submitting} onClick={handleBook} icon={<Ticket className="size-5" />}>
        {buttonLabel}
      </Button>
      <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-slate-500">
        <ShieldCheck className="size-3.5" aria-hidden /> Seats are reserved the moment you book
      </p>
    </aside>
  );
}
