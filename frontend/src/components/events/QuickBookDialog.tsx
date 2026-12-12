import { ArrowUpRight, CalendarDays, MapPin, X } from 'lucide-react';
import { useId } from 'react';
import { Link } from 'react-router';
import type { Booking, EventItem } from '../../api/types';
import { formatDate, formatTime } from '../../lib/dates';
import { Modal } from '../ui/Modal';
import { BookingPanel } from './BookingPanel';
import { CategoryChip } from './CategoryChip';
import { EventPoster } from './EventPoster';

interface QuickBookDialogProps {
  event: EventItem;
  onClose: () => void;
  onBooked: (booking: Booking) => void;
  onBookingFailed: () => void;
}

/** Book an event without leaving the list: the same booking panel as the event page, in a dialog. */
export function QuickBookDialog({ event, onClose, onBooked, onBookingFailed }: QuickBookDialogProps) {
  const titleId = useId();

  return (
    <Modal labelledBy={titleId} onClose={onClose} size="lg">
      <div className="relative h-36 sm:h-44">
        <EventPoster imageUrl={event.imageUrl} category={event.category} eager />
        <div className="absolute inset-0 bg-gradient-to-t from-night-800 via-night-800/30 to-transparent" />
        <CategoryChip category={event.category} className="absolute left-5 top-5" />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 grid size-9 cursor-pointer place-items-center rounded-xl bg-night-950/70 text-slate-200 backdrop-blur transition hover:bg-night-950 hover:text-white"
        >
          <X className="size-4" />
        </button>
      </div>
      <div className="px-6 pt-1">
        <h2 id={titleId} className="text-2xl font-bold text-white">
          {event.name}
        </h2>
        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-400">
          <span className="flex items-center gap-1.5">
            <CalendarDays className="size-4 text-brand-400" aria-hidden /> {formatDate(event.dateTime)} · {formatTime(event.dateTime)}
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin className="size-4 text-brand-400" aria-hidden /> {event.venue}
          </span>
        </div>
        <Link to={`/events/${event.id}`} className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-brand-300 hover:text-brand-200">
          View full details <ArrowUpRight className="size-3.5" aria-hidden />
        </Link>
      </div>
      <BookingPanel event={event} onBooked={onBooked} onBookingFailed={onBookingFailed} embedded />
    </Modal>
  );
}
