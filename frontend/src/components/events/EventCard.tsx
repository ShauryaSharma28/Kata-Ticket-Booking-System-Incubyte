import { CalendarDays, MapPin, Ticket } from 'lucide-react';
import { Link } from 'react-router';
import type { EventItem } from '../../api/types';
import { getAvailability } from '../../lib/availability';
import { cn } from '../../lib/cn';
import { dateBadge, formatDate, formatTime } from '../../lib/dates';
import { formatPrice } from '../../lib/money';
import { Button } from '../ui/Button';
import { AvailabilityBadge } from './AvailabilityBadge';
import { CategoryChip } from './CategoryChip';
import { EventPoster } from './EventPoster';

/**
 * Poster-style card for the discovery grid. The poster and details link to the
 * event page; the Book button opens booking straight away and is disabled when
 * the event is sold out or has started.
 */
export function EventCard({ event, onBook }: { event: EventItem; onBook: (event: EventItem) => void }) {
  const availability = getAvailability(event);
  const badge = dateBadge(event.dateTime);
  const unavailable = !availability.canBook;

  return (
    <article
      aria-label={event.name}
      className="glass group overflow-hidden rounded-3xl transition duration-300 animate-fade-up hover:-translate-y-1 hover:border-brand-400/40 hover:shadow-2xl hover:shadow-brand-500/20"
    >
      <Link to={`/events/${event.id}`} className="block">
        <div className="relative aspect-[4/3] overflow-hidden">
          <EventPoster
            imageUrl={event.imageUrl}
            category={event.category}
            className={cn('transition duration-700 group-hover:scale-110', unavailable && 'grayscale-[60%]')}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-night-900 via-night-900/10 to-transparent" />
          <div className="absolute left-4 top-4 grid min-w-14 place-items-center rounded-2xl border border-white/15 bg-night-950/70 px-2 py-1.5 text-center backdrop-blur-md">
            <span className="text-[10px] font-bold tracking-widest text-brand-300">{badge.month}</span>
            <span className="font-display text-2xl font-bold leading-none text-white">{badge.day}</span>
          </div>
          <CategoryChip category={event.category} className="absolute right-4 top-4" />
          <AvailabilityBadge availability={availability} className="absolute bottom-4 left-4" />
        </div>
        <div className="space-y-3 px-5 pt-5">
          <h3 className="line-clamp-1 text-lg font-bold text-white transition group-hover:text-brand-200">{event.name}</h3>
          <div className="space-y-1.5 text-sm text-slate-400">
            <p className="flex items-center gap-2">
              <MapPin className="size-4 shrink-0 text-brand-400" aria-hidden />
              <span className="line-clamp-1">{event.venue}</span>
            </p>
            <p className="flex items-center gap-2">
              <CalendarDays className="size-4 shrink-0 text-brand-400" aria-hidden />
              {formatDate(event.dateTime)} · {formatTime(event.dateTime)}
            </p>
          </div>
        </div>
      </Link>
      <div className="mx-5 mt-3 flex items-center justify-between gap-3 border-t border-white/10 py-4">
        <div>
          <span className="block text-[11px] uppercase tracking-wider text-slate-500">Per ticket</span>
          <span className="font-display text-xl font-bold text-white">{formatPrice(event.ticketPrice)}</span>
        </div>
        <Button
          size="sm"
          icon={<Ticket className="size-4" />}
          disabled={unavailable}
          onClick={() => onBook(event)}
          aria-label={`Book tickets for ${event.name}`}
          title={unavailable ? availability.label : undefined}
          className="px-4"
        >
          Book
        </Button>
      </div>
    </article>
  );
}

/** Same footprint as EventCard while events load. */
export function EventCardSkeleton() {
  return (
    <div className="glass overflow-hidden rounded-3xl" aria-hidden>
      <div className="skeleton aspect-[4/3] rounded-none" />
      <div className="space-y-3 p-5">
        <div className="skeleton h-5 w-3/4" />
        <div className="skeleton h-4 w-1/2" />
        <div className="skeleton h-4 w-2/3" />
      </div>
    </div>
  );
}
