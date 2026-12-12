import { isAxiosError } from 'axios';
import { SearchX } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { getEvent, updateEvent } from '../../api/eventsApi';
import { getErrorMessage } from '../../api/errors';
import type { EventItem } from '../../api/types';
import { EventForm } from '../../components/admin/EventForm';
import { Alert } from '../../components/ui/Alert';
import { EmptyState } from '../../components/ui/EmptyState';
import { Spinner } from '../../components/ui/Spinner';
import { useToast } from '../../components/ui/Toast';
import { toFormValues, toUpdatePayload, type EventFormValues } from '../../lib/eventForm';
import { AdminPageHeader } from './AdminPageHeader';

type LoadState = { status: 'loading' } | { status: 'notFound' } | { status: 'error'; message: string } | { status: 'ready'; event: EventItem };

export function EditEventPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [state, setState] = useState<LoadState>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    getEvent(id)
      .then((event) => active && setState({ status: 'ready', event }))
      .catch((error: unknown) => {
        if (!active) return;
        if (isAxiosError(error) && error.response?.status === 404) setState({ status: 'notFound' });
        else setState({ status: 'error', message: getErrorMessage(error) });
      });
    return () => {
      active = false;
    };
  }, [id]);

  async function handleSubmit(values: EventFormValues) {
    const updated = await updateEvent(id, toUpdatePayload(values));
    toast(`${updated.name} was updated.`, 'success');
    navigate('/admin');
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      {state.status === 'loading' && (
        <div className="grid place-items-center py-24">
          <Spinner />
        </div>
      )}
      {state.status === 'notFound' && (
        <EmptyState
          icon={SearchX}
          title="Event not found"
          action={
            <Link to="/admin" className="font-semibold text-brand-300 hover:text-brand-200">
              Back to all events
            </Link>
          }
        >
          It may have been deleted.
        </EmptyState>
      )}
      {state.status === 'error' && <Alert>{state.message}</Alert>}
      {state.status === 'ready' && (
        <>
          <AdminPageHeader title={`Edit ${state.event.name}`} subtitle="Changes are visible to customers as soon as you save." />
          <EventForm mode="edit" initial={toFormValues(state.event)} currentSeats={state.event.seatsAvailable} onSubmit={handleSubmit} />
        </>
      )}
    </div>
  );
}
