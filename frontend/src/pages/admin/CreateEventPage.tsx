import { useNavigate } from 'react-router';
import { createEvent } from '../../api/eventsApi';
import { EventForm } from '../../components/admin/EventForm';
import { useToast } from '../../components/ui/Toast';
import { emptyEventForm, toCreatePayload, type EventFormValues } from '../../lib/eventForm';
import { AdminPageHeader } from './AdminPageHeader';

export function CreateEventPage() {
  const navigate = useNavigate();
  const toast = useToast();

  async function handleSubmit(values: EventFormValues) {
    const created = await createEvent(toCreatePayload(values));
    toast(`${created.name} was created.`, 'success');
    navigate('/admin');
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <AdminPageHeader title="Create a new event" subtitle="It goes live for customers as soon as you save it." />
      <EventForm mode="create" initial={emptyEventForm()} onSubmit={handleSubmit} />
    </div>
  );
}
