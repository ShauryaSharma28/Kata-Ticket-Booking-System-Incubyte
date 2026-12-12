import { useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../lib/cn';

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
  icon?: ReactNode;
}

/** Labelled input that shows its validation error underneath and marks itself invalid for screen readers. */
export function TextField({ label, error, hint, icon, className, id, onWheel, ...props }: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const messageId = `${inputId}-message`;

  return (
    <div className={cn('space-y-1.5', className)}>
      <label htmlFor={inputId} className="block text-sm font-medium text-slate-300">
        {label}
      </label>
      <div className="relative">
        {icon && <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-500">{icon}</span>}
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? messageId : undefined}
          className={cn(
            'h-11 w-full rounded-xl border bg-night-900/70 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 transition focus:outline-none focus:ring-2',
            Boolean(icon) && 'pl-10',
            error ? 'border-rose-400/70 focus:ring-rose-400/40' : 'border-white/10 focus:border-brand-400/60 focus:ring-brand-400/30',
          )}
          onWheel={(event) => {
            // Browsers change a focused number when the page is scrolled over it; blurring prevents silent edits.
            if (props.type === 'number') event.currentTarget.blur();
            onWheel?.(event);
          }}
          {...props}
        />
      </div>
      {(error || hint) && (
        <p id={messageId} className={cn('text-xs', error ? 'text-rose-300' : 'text-slate-500')}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
}
