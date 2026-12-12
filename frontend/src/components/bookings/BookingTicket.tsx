import { ArrowUpRight, CalendarDays, Clock, MapPin, XCircle } from 'lucide-react';
import { Link } from 'react-router';
import type { Booking } from '../../api/types';
import { bookingReference } from '../../lib/bookingReference';
import { cn } from '../../lib/cn';
import { formatDate, formatTime } from '../../lib/dates';
import { formatPrice } from '../../lib/money';
import { CategoryChip } from '../events/CategoryChip';
import { EventPoster } from '../events/EventPoster';

export type TicketKind = 'upcoming' | 'past' | 'cancelled';

const STATUS: Record<TicketKind, { label: string; className: string }> = {
  upcoming: { label: 'Confirmed', className: 'border-emerald-300/30 bg-emerald-950/70 text-emerald-200' },
  past: { label: 'Completed', className: 'border-slate-300/20 bg-slate-900/80 text-slate-300' },
  cancelled: { label: 'Cancelled', className: 'border-rose-300/30 bg-rose-950/80 text-rose-200' },
};

interface BookingTicketProps {
  booking: Booking;
  kind: TicketKind;
  /** Only given for upcoming bookings, the only ones that can be cancelled. */
  onCancel?: () => void;
}

/** One booking drawn as a ticket: poster, event details, then a tear-off stub with the reference and price. */
export function BookingTicket({ booking, kind, onCancel }: BookingTicketProps) {
  const { event } = booking;
  const status = STATUS[kind];
  const faded = kind !== 'upcoming';

  return (
    <article aria-label={event.name} className="glass group relative flex flex-col overflow-hidden rounded-3xl animate-fade-up md:flex-row">
      <div className="relative h-40 shrink-0 md:h-auto md:w-56">
        <EventPoster imageUrl={event.imageUrl} category={event.category} className={cn(faded && 'grayscale', 'transition duration-700 group-hover:scale-105')} />
        <div className="absolute inset-0 bg-gradient-to-t from-night-900/80 to-transparent md:bg-gradient-to-r md:from-transparent md:to-night-900/60" />
        <CategoryChip category={event.category} className="absolute left-4 top-4" />
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className={cn('rounded-full border px-2.5 py-0.5 text-xs font-semibold', status.className)}>{status.label}</span>
          {booking.cancelledAt && <span className="text-xs text-slate-500">on {formatDate(booking.cancelledAt)}</span>}
        </div>
        <h3 className={cn('text-xl font-bold', faded ? 'text-slate-300' : 'text-white')}>{event.name}</h3>
        <div className="grid gap-1.5 text-sm text-slate-400 sm:grid-cols-2">
          <span className="flex items-center gap-2">
            <CalendarDays className="size-4 text-brand-400" aria-hidden /> {formatDate(event.dateTime)}
          </span>
          <span className="flex items-center gap-2">
            <Clock className="size-4 text-brand-400" aria-hidden /> {formatTime(event.dateTime)}
          </span>
          <span className="flex items-center gap-2 sm:col-span-2">
            <MapPin className="size-4 text-brand-400" aria-hidden /> {event.venue}
          </span>
        </div>
        <div className="mt-auto flex flex-wrap gap-2 pt-2">
          <Link to={`/events/${event.id}`} className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-sm font-medium text-brand-300 hover:bg-white/5 hover:text-brand-200">
            View event <ArrowUpRight className="size-3.5" aria-hidden />
          </Link>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-rose-300 transition hover:bg-rose-500/10 hover:text-rose-200"
            >
              <XCircle className="size-4" aria-hidden /> Cancel booking
            </button>
          )}
        </div>
      </div>

      {/* Tear-off stub, separated by a dashed perforation with notches cut out of the edge. */}
      <div className="relative border-t-2 border-dashed border-white/10 md:border-l-2 md:border-t-0">
        <span className="absolute -left-3 -top-3 size-6 rounded-full bg-night-950 md:-left-3 md:-top-3" aria-hidden />
        <span className="absolute -right-3 -top-3 size-6 rounded-full bg-night-950 md:-bottom-3 md:-left-3 md:right-auto md:top-auto" aria-hidden />
        <dl className="grid grid-cols-3 gap-4 p-5 sm:p-6 md:w-48 md:grid-cols-1">
          <div>
            <dt className="text-[11px] uppercase tracking-wider text-slate-500">Ref</dt>
            <dd className="font-mono text-sm font-bold tracking-wider text-brand-200">{bookingReference(booking.id)}</dd>
          </div>
          <div>
            <dt className="text-[11px] uppercase tracking-wider text-slate-500">Admits</dt>
            <dd className="text-sm font-bold text-white">{`${booking.tickets} ${booking.tickets === 1 ? 'ticket' : 'tickets'}`}</dd>
          </div>
          <div>
            <dt className="text-[11px] uppercase tracking-wider text-slate-500">Total</dt>
            <dd className={cn('font-display text-lg font-bold', faded ? 'text-slate-300' : 'text-gradient')}>{formatPrice(booking.totalPrice)}</dd>
          </div>
        </dl>
      </div>
    </article>
  );
}

export function BookingTicketSkeleton() {
  return (
    <div className="glass flex flex-col overflow-hidden rounded-3xl md:flex-row" aria-hidden>
      <div className="skeleton h-40 rounded-none md:h-44 md:w-56" />
      <div className="flex-1 space-y-3 p-6">
        <div className="skeleton h-4 w-24" />
        <div className="skeleton h-6 w-2/3" />
        <div className="skeleton h-4 w-1/2" />
      </div>
    </div>
  );
}
