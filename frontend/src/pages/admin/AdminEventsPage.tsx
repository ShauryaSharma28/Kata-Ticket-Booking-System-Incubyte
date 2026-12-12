import { CalendarDays, Armchair, CircleSlash, Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { deleteEvent, listUpcomingEvents } from '../../api/eventsApi';
import { getErrorMessage } from '../../api/errors';
import type { EventItem } from '../../api/types';
import { AddSeatsDialog } from '../../components/admin/AddSeatsDialog';
import { AvailabilityBadge } from '../../components/events/AvailabilityBadge';
import { CategoryChip } from '../../components/events/CategoryChip';
import { EventPoster } from '../../components/events/EventPoster';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { useToast } from '../../components/ui/Toast';
import { getAvailability } from '../../lib/availability';
import { formatDate, formatTime } from '../../lib/dates';
import { formatPrice } from '../../lib/money';

type LoadState = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; events: EventItem[] };

const primaryLink =
  'inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-500 to-glow-500 px-5 text-sm font-semibold text-white shadow-lg shadow-brand-500/25 transition hover:brightness-110';

const iconButton = 'grid size-9 cursor-pointer place-items-center rounded-lg text-slate-400 transition hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-40';

/** Admin home: every upcoming event, with edit, add-seats and delete actions. */
export function AdminEventsPage() {
  const toast = useToast();
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [seatsFor, setSeatsFor] = useState<EventItem | null>(null);
  const [toDelete, setToDelete] = useState<EventItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setState({ status: 'loading' });
    try {
      setState({ status: 'ready', events: await listUpcomingEvents() });
    } catch (error) {
      setState({ status: 'error', message: getErrorMessage(error) });
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const updateEvents = (change: (events: EventItem[]) => EventItem[]) =>
    setState((current) => (current.status === 'ready' ? { status: 'ready', events: change(current.events) } : current));

  function handleSeatsAdded(updated: EventItem, seatsAdded: number) {
    updateEvents((events) => events.map((event) => (event.id === updated.id ? updated : event)));
    setSeatsFor(null);
    toast(`Added ${seatsAdded} ${seatsAdded === 1 ? 'seat' : 'seats'} to ${updated.name}.`, 'success');
  }

  async function confirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteEvent(toDelete.id);
      updateEvents((events) => events.filter((event) => event.id !== toDelete.id));
      toast(`${toDelete.name} was deleted.`, 'success');
    } catch (error) {
      toast(getErrorMessage(error), 'error');
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-300">Admin</p>
          <h1 className="mt-1 text-3xl font-bold text-white sm:text-4xl">Manage events</h1>
          <p className="mt-2 text-slate-400">Create, edit and delete events, and add seats when demand grows.</p>
        </div>
        <Link to="/admin/events/new" className={primaryLink}>
          <Plus className="size-4" aria-hidden /> New event
        </Link>
      </header>

      {state.status === 'loading' && <TableSkeleton />}

      {state.status === 'error' && (
        <div className="mt-8 space-y-4">
          <Alert>{state.message}</Alert>
          <Button variant="secondary" onClick={() => void load()}>
            <RotateCcw className="size-4" aria-hidden /> Try again
          </Button>
        </div>
      )}

      {state.status === 'ready' && (
        <>
          <Summary events={state.events} />
          {state.events.length === 0 ? (
            <div className="mt-8">
              <EmptyState
                icon={CalendarDays}
                title="No upcoming events"
                action={
                  <Link to="/admin/events/new" className={primaryLink}>
                    <Plus className="size-4" aria-hidden /> Create an event
                  </Link>
                }
              >
                Events you create appear here and on the customer homepage.
              </EmptyState>
            </div>
          ) : (
            <EventsTable events={state.events} onAddSeats={setSeatsFor} onDelete={setToDelete} />
          )}
        </>
      )}

      {seatsFor && <AddSeatsDialog event={seatsFor} onClose={() => setSeatsFor(null)} onAdded={handleSeatsAdded} />}

      {toDelete && (
        <ConfirmDialog
          title="Delete this event?"
          confirmLabel="Yes, delete event"
          cancelLabel="Keep event"
          busy={deleting}
          onConfirm={() => void confirmDelete()}
          onCancel={() => setToDelete(null)}
        >
          <strong className="text-slate-200">{toDelete.name}</strong> will be removed permanently. Events that already have bookings
          can't be deleted, so customers' booking history stays intact.
        </ConfirmDialog>
      )}
    </div>
  );
}

function Summary({ events }: { events: EventItem[] }) {
  const seats = events.reduce((total, event) => total + event.seatsAvailable, 0);
  const soldOut = events.filter((event) => event.seatsAvailable === 0).length;
  return (
    <dl className="mt-8 grid gap-4 sm:grid-cols-3">
      <Stat icon={<CalendarDays className="size-5" />} label="Upcoming events" value={events.length} />
      <Stat icon={<Armchair className="size-5" />} label="Seats available" value={seats.toLocaleString('en-IN')} />
      <Stat icon={<CircleSlash className="size-5" />} label="Sold out events" value={soldOut} />
    </dl>
  );
}

function Stat({ icon, label, value }: { icon: ReactNode; label: string; value: ReactNode }) {
  return (
    <div className="glass flex items-center gap-4 rounded-2xl p-5">
      <span className="grid size-11 place-items-center rounded-xl bg-brand-500/15 text-brand-300 ring-1 ring-brand-400/20" aria-hidden>
        {icon}
      </span>
      <div>
        <dt className="text-sm text-slate-400">{label}</dt>
        <dd className="font-display text-2xl font-bold text-white">{value}</dd>
      </div>
    </div>
  );
}

interface EventsTableProps {
  events: EventItem[];
  onAddSeats: (event: EventItem) => void;
  onDelete: (event: EventItem) => void;
}

function EventsTable({ events, onAddSeats, onDelete }: EventsTableProps) {
  return (
    <div className="glass mt-8 overflow-x-auto rounded-3xl">
      <table className="w-full min-w-[760px] text-left text-sm">
        <caption className="sr-only">All upcoming events, with actions</caption>
        <thead className="border-b border-white/10 text-xs uppercase tracking-wider text-slate-500">
          <tr>
            <th scope="col" className="px-5 py-4 font-semibold">Event</th>
            <th scope="col" className="px-5 py-4 font-semibold">Date</th>
            <th scope="col" className="px-5 py-4 font-semibold">Price</th>
            <th scope="col" className="px-5 py-4 font-semibold">Seats</th>
            <th scope="col" className="px-5 py-4 text-right font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {events.map((event) => {
            const availability = getAvailability(event);
            return (
              <tr key={event.id} className="transition hover:bg-white/[0.03]">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-4">
                    <div className="relative size-14 shrink-0 overflow-hidden rounded-xl">
                      <EventPoster imageUrl={event.imageUrl} category={event.category} />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-white">{event.name}</p>
                      <p className="truncate text-slate-400">{event.venue}</p>
                      <div className="mt-1.5 flex items-center gap-2">
                        <CategoryChip category={event.category} />
                        <span className="font-mono text-xs text-slate-500">{event.code}</span>
                      </div>
                    </div>
                  </div>
                </td>
                <td className="whitespace-nowrap px-5 py-4 text-slate-300">
                  {formatDate(event.dateTime)}
                  <span className="block text-slate-500">{formatTime(event.dateTime)}</span>
                </td>
                <td className="whitespace-nowrap px-5 py-4 font-semibold text-white">{formatPrice(event.ticketPrice)}</td>
                <td className="px-5 py-4">
                  <AvailabilityBadge availability={availability} />
                </td>
                <td className="px-5 py-4">
                  <div className="flex justify-end gap-1">
                    <Link to={`/admin/events/${event.id}/edit`} aria-label={`Edit ${event.name}`} title="Edit" className={iconButton}>
                      <Pencil className="size-4" aria-hidden />
                    </Link>
                    <button
                      type="button"
                      onClick={() => onAddSeats(event)}
                      aria-label={`Add seats to ${event.name}`}
                      title="Add seats"
                      className={iconButton}
                    >
                      <Armchair className="size-4" aria-hidden />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(event)}
                      aria-label={`Delete ${event.name}`}
                      title="Delete"
                      className={`${iconButton} hover:bg-rose-500/15 hover:text-rose-300`}
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function TableSkeleton() {
  return (
    <div className="mt-8 space-y-3" aria-hidden>
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="skeleton h-20 rounded-2xl" />
      ))}
    </div>
  );
}
