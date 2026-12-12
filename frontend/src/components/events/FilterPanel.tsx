import { X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { EventFilters } from '../../lib/eventFilters';
import { Button } from '../ui/Button';
import { TextField } from '../ui/TextField';

type PanelFields = Pick<EventFilters, 'venue' | 'from' | 'to' | 'minPrice' | 'maxPrice'>;

interface FilterPanelProps {
  initial: PanelFields;
  onApply: (fields: PanelFields) => void;
  onClose: () => void;
}

/** Venue, date range and price range. Values are checked by the API, which explains any problem. */
export function FilterPanel({ initial, onApply, onClose }: FilterPanelProps) {
  const [fields, setFields] = useState<PanelFields>(initial);
  const set = (key: keyof PanelFields) => (event: React.ChangeEvent<HTMLInputElement>) =>
    setFields((current) => ({ ...current, [key]: event.target.value }));

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    onApply(fields);
  }

  return (
    <form onSubmit={handleSubmit} aria-label="Event filters" className="glass mt-4 rounded-3xl p-5 animate-fade-up sm:p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-white">Refine your search</h2>
        <button type="button" onClick={onClose} aria-label="Close filters" className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white">
          <X className="size-4" />
        </button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <TextField label="Venue" value={fields.venue ?? ''} onChange={set('venue')} placeholder="Any venue" />
        <TextField label="From date" type="date" value={fields.from ?? ''} onChange={set('from')} />
        <TextField label="To date" type="date" value={fields.to ?? ''} onChange={set('to')} />
        <TextField label="Min price" type="number" min={0} inputMode="decimal" value={fields.minPrice ?? ''} onChange={set('minPrice')} placeholder="₹0" />
        <TextField label="Max price" type="number" min={0} inputMode="decimal" value={fields.maxPrice ?? ''} onChange={set('maxPrice')} placeholder="Any" />
      </div>
      <div className="mt-5 flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={() => setFields({})}>
          Reset
        </Button>
        <Button type="submit">Apply filters</Button>
      </div>
    </form>
  );
}
