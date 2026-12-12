import { ArrowRight, CalendarDays, CircleCheckBig, Clock, MapPin, Ticket } from 'lucide-react';
import { Link, Navigate, useLocation } from 'react-router';
import type { Booking, EventItem } from '../api/types';
import { CategoryChip } from '../components/events/CategoryChip';
import { EventPoster } from '../components/events/EventPoster';
import { bookingReference } from '../lib/bookingReference';
import { formatDate, formatTime } from '../lib/dates';
import { formatPrice } from '../lib/money';

interface ConfirmationState {
  booking: Booking;
  event: EventItem;
}

/**
 * Shown straight after a successful booking. The booking arrives in router
 * state from the details page; opened any other way (refresh, typed URL) it goes home.
 */
export function BookingConfirmationPage() {
  const state = useLocation().state as ConfirmationState | null;
  if (!state?.booking || !state.event) return <Navigate to="/" replace />;

  const { booking, event } = state;
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:py-14">
      <div className="text-center">
        <div className="relative mx-auto mb-6 grid size-20 place-items-center animate-pop">
          <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/20 [animation-iteration-count:2]" aria-hidden />
          <span className="relative grid size-20 place-items-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 text-white shadow-2xl shadow-emerald-500/40">
            <CircleCheckBig className="size-10" aria-hidden />
          </span>
        </div>
        <h1 className="text-4xl font-bold text-white sm:text-5xl">You're going!</h1>
        <p className="mt-3 text-slate-400">Your booking is confirmed and your seats are reserved.</p>
      </div>

      {/* A ticket: poster stub on top, details below, separated by a perforated tear line. */}
      <article aria-label="Your ticket" className="relative mt-10 overflow-hidden rounded-[2rem] border border-white/10 bg-night-800/80 shadow-2xl shadow-brand-900/40 animate-fade-up [animation-delay:150ms]">
        <div className="relative h-44 sm:h-52">
          <EventPoster imageUrl={event.imageUrl} category={event.category} eager />
          <div className="absolute inset-0 bg-gradient-to-t from-night-800 via-night-800/40 to-transparent" />
          <CategoryChip category={event.category} className="absolute left-5 top-5" />
        </div>

        <div className="px-6 pb-6 sm:px-8">
          <h2 className="text-2xl font-bold text-white sm:text-3xl">{event.name}</h2>
          <div className="mt-3 grid gap-2 text-sm text-slate-300 sm:grid-cols-3">
            <span className="flex items-center gap-2">
              <CalendarDays className="size-4 text-brand-400" aria-hidden /> {formatDate(event.dateTime)}
            </span>
            <span className="flex items-center gap-2">
              <Clock className="size-4 text-brand-400" aria-hidden /> {formatTime(event.dateTime)}
            </span>
            <span className="flex items-center gap-2">
              <MapPin className="size-4 text-brand-400" aria-hidden /> {event.venue}
            </span>
          </div>
        </div>

        <div className="relative flex items-center" aria-hidden>
          <span className="absolute -left-4 size-8 rounded-full bg-night-950" />
          <span className="mx-6 w-full border-t-2 border-dashed border-white/15" />
          <span className="absolute -right-4 size-8 rounded-full bg-night-950" />
        </div>

        <dl className="grid grid-cols-2 gap-6 px-6 py-6 sm:grid-cols-3 sm:px-8">
          <div>
            <dt className="text-xs uppercase tracking-wider text-slate-500">Booking ref</dt>
            <dd className="mt-1 font-mono text-lg font-bold tracking-wider text-brand-200">{bookingReference(booking.id)}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wider text-slate-500">Admits</dt>
            <dd className="mt-1 text-lg font-bold text-white">{`${booking.tickets} ${booking.tickets === 1 ? 'ticket' : 'tickets'}`}</dd>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <dt className="text-xs uppercase tracking-wider text-slate-500">Total paid</dt>
            <dd className="mt-1 font-display text-2xl font-bold text-gradient">{formatPrice(booking.totalPrice)}</dd>
            <dd className="text-xs text-slate-500">{formatPrice(booking.unitPrice)} each</dd>
          </div>
        </dl>
      </article>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/bookings" className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 font-semibold text-white transition hover:bg-white/10">
          <Ticket className="size-4" aria-hidden /> View my bookings
        </Link>
        <Link to="/" className="inline-flex h-12 items-center gap-2 rounded-xl bg-gradient-to-r from-brand-500 to-glow-500 px-6 font-semibold text-white shadow-lg shadow-brand-500/30 transition hover:brightness-110">
          Discover more events <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </div>
  );
}
