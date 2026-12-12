import { ArrowRight, CalendarDays, MapPin, RotateCcw, Search, SearchX, SlidersHorizontal, Sparkles, Ticket } from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { getErrorMessage, getFieldErrors } from '../api/errors';
import { getEvent, listUpcomingEvents, searchEvents } from '../api/eventsApi';
import { CATEGORIES, type Booking, type Category, type EventItem } from '../api/types';
import { useAuth } from '../auth/AuthContext';
import { AvailabilityBadge } from '../components/events/AvailabilityBadge';
import { CategoryChip } from '../components/events/CategoryChip';
import { EventCard, EventCardSkeleton } from '../components/events/EventCard';
import { EventPoster } from '../components/events/EventPoster';
import { FilterPanel } from '../components/events/FilterPanel';
import { QuickBookDialog } from '../components/events/QuickBookDialog';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { getAvailability } from '../lib/availability';
import { CATEGORY_STYLES } from '../lib/categories';
import { cn } from '../lib/cn';
import { formatDate, formatTime } from '../lib/dates';
import { filtersFromParams, filtersToParams, hasFilters, type EventFilters } from '../lib/eventFilters';
import { formatPrice } from '../lib/money';

type LoadState = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; events: EventItem[] };

/** Field-level validation messages if the API sent any, otherwise its general message. */
function describeError(error: unknown): string {
  const fieldMessages = Object.values(getFieldErrors(error));
  return fieldMessages.length > 0 ? fieldMessages.join(' ') : getErrorMessage(error);
}

/** Loads upcoming events, or searches when any filter is set. Re-runs when the filters change. */
function useEvents(filters: EventFilters, filtersKey: string) {
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false; // a slower, older request must not overwrite a newer result
    setState({ status: 'loading' });
    (hasFilters(filters) ? searchEvents(filters) : listUpcomingEvents())
      .then((events) => !ignore && setState({ status: 'ready', events }))
      .catch((error) => !ignore && setState({ status: 'error', message: describeError(error) }));
    return () => {
      ignore = true;
    };
    // filtersKey captures every filter value; `filters` is rebuilt from it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtersKey, attempt]);

  /** Swap in a fresher copy of one event (e.g. its seat count after a failed booking). */
  const replaceEvent = (fresh: EventItem) =>
    setState((current) => (current.status === 'ready' ? { ...current, events: current.events.map((e) => (e.id === fresh.id ? fresh : e)) } : current));

  return { state, retry: () => setAttempt((n) => n + 1), replaceEvent };
}

function FeaturedEvent({ event }: { event: EventItem }) {
  return (
    <section aria-label="Featured event" className="relative overflow-hidden rounded-[2rem] border border-white/10 animate-fade-up">
      <div className="absolute inset-0">
        <EventPoster imageUrl={event.imageUrl} category={event.category} eager className="scale-105" />
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-night-950 via-night-950/80 to-night-950/10" />
      <div className="absolute inset-0 bg-gradient-to-t from-night-950/90 via-transparent to-transparent" />
      <div className="relative flex min-h-[22rem] flex-col justify-end gap-4 p-6 sm:min-h-[26rem] sm:p-10 lg:max-w-2xl">
        <div className="flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-brand-500 to-glow-500 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
            <Sparkles className="size-3.5" aria-hidden /> Up next
          </span>
          <CategoryChip category={event.category} />
          <AvailabilityBadge availability={getAvailability(event)} />
        </div>
        <h2 className="text-4xl font-bold leading-tight text-white sm:text-5xl">{event.name}</h2>
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-slate-300">
          <span className="flex items-center gap-2">
            <CalendarDays className="size-4 text-brand-300" aria-hidden /> {formatDate(event.dateTime)} · {formatTime(event.dateTime)}
          </span>
          <span className="flex items-center gap-2">
            <MapPin className="size-4 text-brand-300" aria-hidden /> {event.venue}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-4 pt-2">
          <Link
            to={`/events/${event.id}`}
            className="inline-flex h-12 items-center gap-2 rounded-xl bg-gradient-to-r from-brand-500 to-glow-500 px-6 font-semibold text-white shadow-lg shadow-brand-500/40 transition hover:brightness-110"
          >
            <Ticket className="size-5" aria-hidden /> Get tickets <ArrowRight className="size-4" aria-hidden />
          </Link>
          <span className="text-slate-300">
            from <strong className="font-display text-2xl text-white">{formatPrice(event.ticketPrice)}</strong>
          </span>
        </div>
      </div>
    </section>
  );
}

/** Pick the soonest event people can still book, preferring one with a photo. */
function pickFeatured(events: EventItem[]): EventItem | undefined {
  const bookable = events.filter((event) => getAvailability(event).canBook);
  return bookable.find((event) => event.imageUrl) ?? bookable[0];
}

export function DiscoverPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const filtersKey = searchParams.toString();
  const filters = useMemo(() => filtersFromParams(searchParams), [filtersKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const { state, retry, replaceEvent } = useEvents(filters, filtersKey);
  const navigate = useNavigate();
  const [bookingEvent, setBookingEvent] = useState<EventItem | null>(null);
  const [query, setQuery] = useState(filters.name ?? '');
  const [showFilters, setShowFilters] = useState(false);
  const filtering = hasFilters(filters);
  const panelFilterCount = (['venue', 'from', 'to', 'minPrice', 'maxPrice'] as const).filter((key) => filters[key]).length;

  // Keep the search box in step with the URL (e.g. after "Clear filters" or the back button).
  useEffect(() => setQuery(filters.name ?? ''), [filters.name]);

  const updateFilters = (changes: EventFilters) => setSearchParams(filtersToParams({ ...filters, ...changes }));

  function handleSearch(event: FormEvent) {
    event.preventDefault();
    updateFilters({ name: query });
  }

  function clearFilters() {
    setShowFilters(false);
    setSearchParams(new URLSearchParams());
  }

  function handleBooked(booking: Booking) {
    if (bookingEvent) navigate('/booking-confirmed', { state: { booking, event: bookingEvent } });
  }

  async function refreshBookingEvent() {
    if (!bookingEvent) return;
    try {
      const fresh = await getEvent(bookingEvent.id);
      setBookingEvent(fresh);
      replaceEvent(fresh);
    } catch {
      // Keep showing the error from the booking attempt; the list refreshes on the next visit.
    }
  }

  const featured = !filtering && state.status === 'ready' ? pickFeatured(state.events) : undefined;

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 sm:py-10">
      <header className="animate-fade-up">
        <p className="text-sm font-medium text-brand-300">Hi {user?.name.split(' ')[0]} 👋</p>
        <h1 className="mt-1 text-3xl font-bold text-white sm:text-4xl">
          What are we <span className="text-gradient">experiencing</span> next?
        </h1>
      </header>

      {featured && <FeaturedEvent event={featured} />}

      <section aria-label="Find events" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <form role="search" onSubmit={handleSearch} className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 z-10 size-5 -translate-y-1/2 text-slate-500" aria-hidden />
            <input
              type="search"
              aria-label="Search events"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search events by name…"
              className="h-13 w-full rounded-2xl border border-white/10 bg-night-800/70 pl-12 pr-4 text-slate-100 placeholder:text-slate-500 backdrop-blur focus:border-brand-400/60 focus:outline-none focus:ring-2 focus:ring-brand-400/30"
            />
          </form>
          <Button variant="secondary" size="lg" icon={<SlidersHorizontal className="size-4" />} onClick={() => setShowFilters((open) => !open)} aria-expanded={showFilters}>
            Filters
            {panelFilterCount > 0 && <span className="grid size-5 place-items-center rounded-full bg-brand-500 text-xs text-white">{panelFilterCount}</span>}
          </Button>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
          <CategoryPill label="All" active={!filters.category} onClick={() => updateFilters({ category: '' })} />
          {CATEGORIES.map((category) => (
            <CategoryPill
              key={category}
              category={category}
              label={CATEGORY_STYLES[category].label}
              active={filters.category === category}
              onClick={() => updateFilters({ category: filters.category === category ? '' : category })}
            />
          ))}
          {filtering && (
            <button onClick={clearFilters} className="ml-auto inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 text-sm text-slate-400 hover:text-white">
              <RotateCcw className="size-3.5" aria-hidden /> Clear all
            </button>
          )}
        </div>

        {showFilters && (
          <FilterPanel
            initial={{ venue: filters.venue, from: filters.from, to: filters.to, minPrice: filters.minPrice, maxPrice: filters.maxPrice }}
            onApply={(fields) => {
              setShowFilters(false);
              updateFilters({ venue: '', from: '', to: '', minPrice: '', maxPrice: '', ...fields });
            }}
            onClose={() => setShowFilters(false)}
          />
        )}
      </section>

      <section aria-labelledby="results-heading" className="space-y-5">
        <div className="flex items-baseline justify-between">
          <h2 id="results-heading" className="text-2xl font-bold text-white">
            {filtering ? 'Search results' : 'All upcoming events'}
          </h2>
          {state.status === 'ready' && state.events.length > 0 && (
            <p className="text-sm text-slate-400">
              {state.events.length} {state.events.length === 1 ? 'event' : 'events'}
            </p>
          )}
        </div>
        <Results state={state} filtering={filtering} onRetry={retry} onClear={clearFilters} onBook={setBookingEvent} />
      </section>

      {bookingEvent && (
        <QuickBookDialog event={bookingEvent} onClose={() => setBookingEvent(null)} onBooked={handleBooked} onBookingFailed={refreshBookingEvent} />
      )}
    </div>
  );
}

function CategoryPill({ label, active, onClick, category }: { label: string; active: boolean; onClick: () => void; category?: Category }) {
  const Icon = category ? CATEGORY_STYLES[category].icon : Sparkles;
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-semibold transition',
        active
          ? 'border-transparent bg-gradient-to-r from-brand-500 to-glow-500 text-white shadow-lg shadow-brand-500/30'
          : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/20 hover:bg-white/10 hover:text-white',
      )}
    >
      <Icon className="size-4" aria-hidden />
      {label}
    </button>
  );
}

interface ResultsProps {
  state: LoadState;
  filtering: boolean;
  onRetry: () => void;
  onClear: () => void;
  onBook: (event: EventItem) => void;
}

function Results({ state, filtering, onRetry, onClear, onBook }: ResultsProps) {
  if (state.status === 'loading') {
    return (
      <div role="status" aria-label="Loading events" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <EventCardSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (state.status === 'error') {
    return (
      <div className="space-y-4">
        <Alert>{state.message}</Alert>
        <Button variant="secondary" icon={<RotateCcw className="size-4" />} onClick={onRetry}>
          Try again
        </Button>
      </div>
    );
  }

  if (state.events.length === 0) {
    return filtering ? (
      <EmptyState icon={SearchX} title="No events match your search" action={<Button onClick={onClear}>Clear filters</Button>}>
        Try a different name, widen the dates or raise the price limit.
      </EmptyState>
    ) : (
      <EmptyState icon={CalendarDays} title="No upcoming events yet">
        New events are added all the time. Check back soon!
      </EmptyState>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {state.events.map((event, index) => (
        <div key={event.id} style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }} className="animate-fade-up">
          <EventCard event={event} onBook={onBook} />
        </div>
      ))}
    </div>
  );
}
