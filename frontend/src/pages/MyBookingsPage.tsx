import { CalendarCheck, History, RotateCcw, Ticket, XCircle, type LucideIcon } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router';
import { cancelBooking, listMyBookings } from '../api/bookingsApi';
import { getErrorMessage } from '../api/errors';
import type { Booking } from '../api/types';
import { BookingTicket, BookingTicketSkeleton, type TicketKind } from '../components/bookings/BookingTicket';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { useToast } from '../components/ui/Toast';
import { groupBookings } from '../lib/bookingGroups';
import { cn } from '../lib/cn';

type LoadState = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; bookings: Booking[] };

const TABS: Array<{ id: TicketKind; label: string; icon: LucideIcon; empty: string; emptyText: string }> = [
  { id: 'upcoming', label: 'Upcoming', icon: CalendarCheck, empty: 'No upcoming bookings', emptyText: 'Find something you love and grab your seats.' },
  { id: 'past', label: 'Past', icon: History, empty: 'No past bookings', emptyText: 'Events you attend will appear here afterwards.' },
  { id: 'cancelled', label: 'Cancelled', icon: XCircle, empty: 'No cancelled bookings', emptyText: 'Bookings you cancel are kept here for your records.' },
];

const ticketsText = (n: number) => `${n} ${n === 1 ? 'ticket' : 'tickets'}`;

export function MyBookingsPage() {
  const toast = useToast();
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [tab, setTab] = useState<TicketKind>('upcoming');
  const [toCancel, setToCancel] = useState<Booking | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const tabRefs = useRef<Record<TicketKind, HTMLButtonElement | null>>({ upcoming: null, past: null, cancelled: null });

  const load = useCallback(async (showSkeleton: boolean) => {
    if (showSkeleton) setState({ status: 'loading' });
    try {
      setState({ status: 'ready', bookings: await listMyBookings() });
    } catch (error) {
      setState({ status: 'error', message: getErrorMessage(error) });
    }
  }, []);

  useEffect(() => {
    void load(true);
  }, [load]);

  const groups = useMemo(() => groupBookings(state.status === 'ready' ? state.bookings : []), [state]);

  async function confirmCancel() {
    if (!toCancel) return;
    setCancelling(true);
    try {
      const updated = await cancelBooking(toCancel.id);
      setState((current) => (current.status === 'ready' ? { status: 'ready', bookings: current.bookings.map((b) => (b.id === updated.id ? updated : b)) } : current));
      toast(`Booking cancelled. Your ${ticketsText(updated.tickets)} ${updated.tickets === 1 ? 'has' : 'have'} been released.`);
    } catch (error) {
      toast(getErrorMessage(error), 'error');
      void load(false); // the booking may have changed elsewhere; show the truth
    } finally {
      setCancelling(false);
      setToCancel(null);
    }
  }

  // Left/Right arrow keys move between tabs, as screen-reader users expect.
  function handleTabKey(event: KeyboardEvent, index: number) {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    const next = TABS[(index + (event.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length].id;
    setTab(next);
    tabRefs.current[next]?.focus();
  }

  const activeTab = TABS.find((t) => t.id === tab)!;
  const visible = groups[tab];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <header className="animate-fade-up">
        <h1 className="text-3xl font-bold text-white sm:text-4xl">
          My <span className="text-gradient">Bookings</span>
        </h1>
        <p className="mt-2 text-slate-400">Your tickets, past and present, in one place.</p>
      </header>

      <div role="tablist" aria-label="Booking status" className="glass mt-8 inline-flex rounded-2xl p-1.5">
        {TABS.map((t, index) => (
          <button
            key={t.id}
            ref={(el) => {
              tabRefs.current[t.id] = el;
            }}
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls="bookings-panel"
            tabIndex={tab === t.id ? 0 : -1}
            onClick={() => setTab(t.id)}
            onKeyDown={(event) => handleTabKey(event, index)}
            className={cn(
              'inline-flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition sm:px-4',
              tab === t.id ? 'bg-gradient-to-r from-brand-500 to-glow-500 text-white shadow-lg shadow-brand-500/30' : 'text-slate-400 hover:text-white',
            )}
          >
            <t.icon className="hidden size-4 sm:block" aria-hidden />
            {t.label}
            {state.status === 'ready' && (
              <span className={cn('rounded-full px-1.5 text-xs', tab === t.id ? 'bg-white/20' : 'bg-white/10')}>{groups[t.id].length}</span>
            )}
          </button>
        ))}
      </div>

      <section id="bookings-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="mt-6 space-y-5">
        {state.status === 'loading' && (
          <div role="status" aria-label="Loading bookings" className="space-y-5">
            <BookingTicketSkeleton />
            <BookingTicketSkeleton />
          </div>
        )}

        {state.status === 'error' && (
          <div className="space-y-4">
            <Alert>{state.message}</Alert>
            <Button variant="secondary" icon={<RotateCcw className="size-4" />} onClick={() => load(true)}>
              Try again
            </Button>
          </div>
        )}

        {state.status === 'ready' &&
          (visible.length === 0 ? (
            <EmptyState
              icon={tab === 'upcoming' ? Ticket : activeTab.icon}
              title={activeTab.empty}
              action={
                tab === 'upcoming' && (
                  <Link to="/" className="inline-flex h-11 items-center rounded-xl bg-gradient-to-r from-brand-500 to-glow-500 px-5 text-sm font-semibold text-white shadow-lg shadow-brand-500/30 hover:brightness-110">
                    Browse events
                  </Link>
                )
              }
            >
              {activeTab.emptyText}
            </EmptyState>
          ) : (
            visible.map((booking) => (
              <BookingTicket key={booking.id} booking={booking} kind={tab} onCancel={tab === 'upcoming' ? () => setToCancel(booking) : undefined} />
            ))
          ))}
      </section>

      {toCancel && (
        <ConfirmDialog
          title="Cancel this booking?"
          confirmLabel="Yes, cancel booking"
          cancelLabel="Keep booking"
          busy={cancelling}
          onConfirm={confirmCancel}
          onCancel={() => setToCancel(null)}
        >
          Your {ticketsText(toCancel.tickets)} for {toCancel.event.name} will be released to other fans. This can't be undone, but you can book again while seats last.
        </ConfirmDialog>
      )}
    </div>
  );
}
