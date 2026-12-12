import { isAxiosError } from 'axios';
import { ArrowLeft, CalendarDays, Clock, Hash, MapPin, RotateCcw, SearchX } from 'lucide-react';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { getErrorMessage } from '../api/errors';
import { getEvent } from '../api/eventsApi';
import type { Booking, EventItem } from '../api/types';
import { BookingPanel } from '../components/events/BookingPanel';
import { CategoryChip } from '../components/events/CategoryChip';
import { EventPoster } from '../components/events/EventPoster';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { Spinner } from '../components/ui/Spinner';
import { formatDate, formatTime } from '../lib/dates';

type LoadState = { status: 'loading' } | { status: 'notFound' } | { status: 'error'; message: string } | { status: 'ready'; event: EventItem };

export function EventDetailsPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const [state, setState] = useState<LoadState>({ status: 'loading' });

  const load = useCallback(
    async (showSpinner: boolean) => {
      if (showSpinner) setState({ status: 'loading' });
      try {
        setState({ status: 'ready', event: await getEvent(id) });
      } catch (error) {
        if (isAxiosError(error) && error.response?.status === 404) setState({ status: 'notFound' });
        else setState({ status: 'error', message: getErrorMessage(error) });
      }
    },
    [id],
  );

  useEffect(() => {
    void load(true);
  }, [load]);

  function handleBooked(booking: Booking) {
    if (state.status === 'ready') navigate('/booking-confirmed', { state: { booking, event: state.event } });
  }

  if (state.status === 'loading') {
    return (
      <div className="grid min-h-[60vh] place-items-center text-brand-300">
        <Spinner className="size-8" label="Loading event" />
      </div>
    );
  }

  if (state.status === 'notFound') {
    return (
      <div className="mx-auto max-w-xl px-4 py-20">
        <EmptyState icon={SearchX} title="Event not found" action={<BackLink />}>
          This event may have been removed, or the link is incorrect.
        </EmptyState>
      </div>
    );
  }

  if (state.status === 'error') {
    return (
      <div className="mx-auto max-w-xl space-y-4 px-4 py-20">
        <Alert>{state.message}</Alert>
        <Button variant="secondary" icon={<RotateCcw className="size-4" />} onClick={() => load(true)}>
          Try again
        </Button>
      </div>
    );
  }

  const { event } = state;
  return (
    <div className="relative">
      {/* Blurred, darkened poster as an atmospheric backdrop behind the page. */}
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[34rem] overflow-hidden">
        <EventPoster imageUrl={event.imageUrl} category={event.category} eager className="scale-110 blur-2xl opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-b from-night-950/30 via-night-950/70 to-night-950" />
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <BackLink />
        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_380px]">
          <div className="space-y-8 animate-fade-up">
            <div className="relative aspect-[16/9] overflow-hidden rounded-[2rem] border border-white/10 shadow-2xl shadow-black/50">
              <EventPoster imageUrl={event.imageUrl} category={event.category} eager />
              <div className="absolute inset-0 bg-gradient-to-t from-night-950/80 via-transparent to-transparent" />
              <CategoryChip category={event.category} className="absolute left-5 top-5" />
            </div>

            <div>
              <h1 className="text-4xl font-bold leading-tight text-white sm:text-5xl">{event.name}</h1>
              <p className="mt-3 flex items-center gap-2 text-lg text-slate-300">
                <MapPin className="size-5 text-brand-400" aria-hidden /> {event.venue}
              </p>
            </div>

            <dl className="grid gap-4 sm:grid-cols-2">
              <InfoTile icon={<CalendarDays className="size-5" />} label="Date">
                {formatDate(event.dateTime)}
              </InfoTile>
              <InfoTile icon={<Clock className="size-5" />} label="Starts at">
                {formatTime(event.dateTime)}
              </InfoTile>
              <InfoTile icon={<MapPin className="size-5" />} label="Venue">
                {event.venue}
              </InfoTile>
              <InfoTile icon={<Hash className="size-5" />} label="Event code">
                <span className="font-mono">{event.code}</span>
              </InfoTile>
            </dl>
          </div>

          <div className="animate-fade-up [animation-delay:120ms]">
            <BookingPanel event={event} onBooked={handleBooked} onBookingFailed={() => load(false)} />
          </div>
        </div>
      </div>
    </div>
  );
}

function BackLink() {
  return (
    <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition hover:text-white">
      <ArrowLeft className="size-4" aria-hidden /> Back to events
    </Link>
  );
}

function InfoTile({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="glass flex items-center gap-4 rounded-2xl p-4">
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-500/15 text-brand-300" aria-hidden>
        {icon}
      </span>
      <div>
        <dt className="text-xs uppercase tracking-wider text-slate-500">{label}</dt>
        <dd className="font-semibold text-white">{children}</dd>
      </div>
    </div>
  );
}
