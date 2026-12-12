import type { Availability } from '../../lib/availability';
import { cn } from '../../lib/cn';

const tones: Record<Availability['tone'], string> = {
  available: 'bg-emerald-950/70 text-emerald-200 border-emerald-300/30',
  low: 'bg-amber-950/70 text-amber-200 border-amber-300/40',
  soldOut: 'bg-rose-950/80 text-rose-200 border-rose-300/40',
  started: 'bg-slate-900/80 text-slate-200 border-slate-300/30',
};

export function AvailabilityBadge({ availability, className }: { availability: Availability; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold backdrop-blur', tones[availability.tone], className)}>
      <span className={cn('size-1.5 rounded-full bg-current', availability.tone === 'low' && 'animate-pulse')} aria-hidden />
      {availability.label}
    </span>
  );
}
