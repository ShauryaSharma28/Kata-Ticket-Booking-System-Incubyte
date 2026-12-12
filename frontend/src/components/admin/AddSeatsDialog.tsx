import { useId, useState, type FormEvent } from 'react';
import { addSeats } from '../../api/eventsApi';
import { getErrorMessage, getFieldErrors } from '../../api/errors';
import type { EventItem } from '../../api/types';
import { Alert } from '../ui/Alert';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { TextField } from '../ui/TextField';

interface AddSeatsDialogProps {
  event: EventItem;
  onClose: () => void;
  onAdded: (updated: EventItem, seatsAdded: number) => void;
}

/** Asks how many seats to add; the API checks the number and adds them atomically. */
export function AddSeatsDialog({ event, onClose, onAdded }: AddSeatsDialogProps) {
  const titleId = useId();
  const [seats, setSeats] = useState('');
  const [fieldError, setFieldError] = useState<string | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(formEvent: FormEvent) {
    formEvent.preventDefault();
    setSubmitting(true);
    setError(null);
    setFieldError(undefined);
    const amount = Number(seats);
    try {
      onAdded(await addSeats(event.id, amount), amount);
    } catch (err) {
      const fields = getFieldErrors(err);
      if (fields.seats) setFieldError(fields.seats);
      else setError(getErrorMessage(err));
      setSubmitting(false);
    }
  }

  return (
    <Modal labelledBy={titleId} onClose={onClose} locked={submitting}>
      <form onSubmit={handleSubmit} noValidate className="space-y-5 p-6 sm:p-8">
        <div>
          <h2 id={titleId} className="text-2xl font-bold text-white">
            Add seats
          </h2>
          <p className="mt-1 text-slate-400">
            {event.name} has {event.seatsAvailable} {event.seatsAvailable === 1 ? 'seat' : 'seats'} available.
          </p>
        </div>
        {error && <Alert>{error}</Alert>}
        <TextField label="Seats to add" type="number" min={1} step="1" inputMode="numeric" value={seats} onChange={(e) => setSeats(e.target.value)} error={fieldError} placeholder="50" />
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            Add seats
          </Button>
        </div>
      </form>
    </Modal>
  );
}
